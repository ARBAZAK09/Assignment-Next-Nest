<#
.SYNOPSIS
  End-to-end smoke test for the product-service and order-service.

.DESCRIPTION
  Exercises the full backend flow over HTTP and asserts the expected status
  codes / values, including the cross-service order path and the negative
  cases. Prints a PASS/FAIL line per check and a summary, and exits non-zero
  if anything fails (handy for CI).

  The services must already be running:
      cd backend
      npm run start:dev

.EXAMPLE
  ./scripts/smoke-test.ps1

.EXAMPLE
  ./scripts/smoke-test.ps1 -ProductBase http://localhost:3001/api -OrderBase http://localhost:3002/api
#>

[CmdletBinding()]
param(
  [string]$ProductBase = 'http://localhost:3001/api',
  [string]$OrderBase   = 'http://localhost:3002/api'
)

$ErrorActionPreference = 'Stop'
$script:pass = 0
$script:fail = 0

# --- helpers ----------------------------------------------------------------

# Call an endpoint and always return @{ Status = <int>; Body = <object> },
# whether the response was 2xx or an error (4xx/5xx). Works on both Windows
# PowerShell 5.1 and PowerShell 7+.
function Invoke-Api {
  param(
    [Parameter(Mandatory)][string]$Method,
    [Parameter(Mandatory)][string]$Url,
    $Body
  )
  $params = @{ Method = $Method; Uri = $Url; ContentType = 'application/json' }
  if ($null -ne $Body) { $params.Body = ($Body | ConvertTo-Json -Depth 8) }
  try {
    $resp = Invoke-WebRequest @params -UseBasicParsing
    $parsed = $null
    if ($resp.Content) { try { $parsed = $resp.Content | ConvertFrom-Json } catch {} }
    return @{ Status = [int]$resp.StatusCode; Body = $parsed }
  } catch {
    $code = 0
    if ($_.Exception.Response) {
      try { $code = [int]$_.Exception.Response.StatusCode } catch {}
    }
    $parsed = $null
    if ($_.ErrorDetails -and $_.ErrorDetails.Message) {
      try { $parsed = $_.ErrorDetails.Message | ConvertFrom-Json } catch { $parsed = $_.ErrorDetails.Message }
    }
    return @{ Status = $code; Body = $parsed }
  }
}

function Assert-Eq {
  param([string]$Label, $Actual, $Expected)
  if ($Actual -eq $Expected) {
    Write-Host ("  PASS  {0}  (={1})" -f $Label, $Actual) -ForegroundColor Green
    $script:pass++
  } else {
    Write-Host ("  FAIL  {0}  (expected {1}, got {2})" -f $Label, $Expected, $Actual) -ForegroundColor Red
    $script:fail++
  }
}

function Section { param([string]$Text) Write-Host "`n$Text" -ForegroundColor Cyan }

# --- preflight --------------------------------------------------------------

Section "Preflight: are the services up?"
try {
  $ping = Invoke-Api -Method GET -Url "$ProductBase/products"
  if ($ping.Status -ne 200) { throw "unexpected status $($ping.Status)" }
  Write-Host "  product-service reachable at $ProductBase" -ForegroundColor Green
} catch {
  Write-Host "  Could not reach product-service at $ProductBase" -ForegroundColor Red
  Write-Host "  Start the services first:  cd backend && npm run start:dev" -ForegroundColor Yellow
  exit 1
}

# --- happy path -------------------------------------------------------------

Section "Happy path"

$r = Invoke-Api -Method GET -Url "$ProductBase/products"
Assert-Eq "GET /products" $r.Status 200

$r = Invoke-Api -Method POST -Url "$ProductBase/products" -Body @{
  name = 'USB-C Hub'; description = '7-in-1 hub'; price = 45.00; stock = 10; category = 'accessories'
}
Assert-Eq "POST /products (create)" $r.Status 201
$productId = $r.Body.id
Write-Host "        productId = $productId" -ForegroundColor DarkGray

$r = Invoke-Api -Method GET -Url "$ProductBase/products/$productId"
Assert-Eq "GET /products/:id" $r.Status 200

$r = Invoke-Api -Method PATCH -Url "$ProductBase/products/$productId" -Body @{ price = 49.99; stock = 25 }
Assert-Eq "PATCH /products/:id (stock -> 25)" $r.Status 200

Section "Cross-service order flow"

$r = Invoke-Api -Method POST -Url "$OrderBase/orders" -Body @{
  customerName = 'Jane Doe'; customerEmail = 'jane@mail.com'
  items = @(@{ productId = $productId; quantity = 3 })
}
Assert-Eq "POST /orders (reserve stock via product-service)" $r.Status 201
$orderId = $r.Body.id
Assert-Eq "        order totalAmount" $r.Body.totalAmount 149.97
Write-Host "        orderId = $orderId" -ForegroundColor DarkGray

$r = Invoke-Api -Method GET -Url "$ProductBase/products/$productId"
Assert-Eq "stock decremented (25 -> 22)" $r.Body.stock 22

$r = Invoke-Api -Method GET -Url "$OrderBase/orders"
Assert-Eq "GET /orders" $r.Status 200

$r = Invoke-Api -Method GET -Url "$OrderBase/orders/$orderId"
Assert-Eq "GET /orders/:id" $r.Status 200

$r = Invoke-Api -Method PATCH -Url "$OrderBase/orders/$orderId/status" -Body @{ status = 'SHIPPED' }
Assert-Eq "PATCH /orders/:id/status (SHIPPED)" $r.Status 200

$r = Invoke-Api -Method PATCH -Url "$OrderBase/orders/$orderId/cancel"
Assert-Eq "PATCH /orders/:id/cancel" $r.Status 200

$r = Invoke-Api -Method GET -Url "$ProductBase/products/$productId"
Assert-Eq "stock released on cancel (22 -> 25)" $r.Body.stock 25

# --- negative cases ---------------------------------------------------------

Section "Negative cases (these SHOULD fail with the noted code)"

$r = Invoke-Api -Method POST -Url "$OrderBase/orders" -Body @{
  customerName = 'Bob'; customerEmail = 'bob@mail.com'
  items = @(@{ productId = 'does-not-exist'; quantity = 1 })
}
Assert-Eq "order for missing product -> 404" $r.Status 404

$r = Invoke-Api -Method POST -Url "$OrderBase/orders" -Body @{
  customerName = 'Bob'; customerEmail = 'bob@mail.com'
  items = @(@{ productId = $productId; quantity = 999999 })
}
Assert-Eq "quantity beyond stock -> 409" $r.Status 409

$r = Invoke-Api -Method POST -Url "$OrderBase/orders" -Body @{
  customerName = 'Bob'; customerEmail = 'not-an-email'; items = @()
}
Assert-Eq "bad email / empty items -> 400" $r.Status 400

$r = Invoke-Api -Method POST -Url "$ProductBase/products" -Body @{ name = 'Bad'; price = -5 }
Assert-Eq "negative price -> 400" $r.Status 400

# --- cleanup ----------------------------------------------------------------

Section "Cleanup"
$r = Invoke-Api -Method DELETE -Url "$ProductBase/products/$productId"
Assert-Eq "DELETE /products/:id" $r.Status 200

# --- summary ----------------------------------------------------------------

Write-Host ("`n===== RESULT: {0} passed, {1} failed =====" -f $script:pass, $script:fail) `
  -ForegroundColor ($(if ($script:fail -eq 0) { 'Green' } else { 'Red' }))

exit $(if ($script:fail -eq 0) { 0 } else { 1 })
