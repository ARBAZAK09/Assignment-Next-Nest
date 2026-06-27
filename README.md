# Assignment — Next.js + NestJS Microservices

A two-part technical assignment:

| Part | Stack | Folder | What it is |
|------|-------|--------|------------|
| **Backend** | NestJS (monorepo, TCP microservices) | [`/backend`](./backend) | Two microservices — **product-service** and **order-service** — that communicate over TCP. Creating an order in the order-service validates the product and reserves stock by talking to the product-service. |
| **Frontend** | Next.js + TypeScript + MUI | [`/frontend`](./frontend) | A responsive, **JSON-driven dynamic form builder**. Fields (TEXT/LIST/RADIO/…) render entirely from JSON; changing a field's `fieldType` at design level swaps the rendered component live. Data persists in local storage. |

The two parts are independent and can be run separately.

---

## 1. Backend — Product & Order microservices

### Architecture

```
                 REST :3001                         REST :3002
                     │                                  │
            ┌────────▼─────────┐    TCP :4001   ┌───────▼──────────┐
   client ─▶│ product-service  │◀───────────────│  order-service   │◀─ client
            │  (HTTP + TCP)    │  message        │   (HTTP)         │
            └──────────────────┘  patterns       └──────────────────┘
              CRUD products,        reserve/        CRUD orders,
              stock                 release stock   orchestrates order creation
```

- **product-service** is a *hybrid* app: it serves a REST CRUD API **and** listens as a TCP microservice.
- **order-service** serves a REST CRUD API. To create an order it sends TCP messages to the product-service to validate the product and **reserve stock**. If any line fails, already-reserved stock is **released** (compensation).
- Shared message patterns and cross-service types live in a `@app/contracts` library so both apps agree on the wire format at compile time.
- Storage is in-memory (seeded), kept behind a small repository interface so it can be swapped for a real database without touching the service layer.

### Schemas

- **Product**: `id, name, description, sku, price, currency, stock, category, isActive, createdAt, updatedAt`
- **Order**: `id, customerName, customerEmail, items[], currency, totalAmount, status, createdAt, updatedAt`
- **OrderItem** (snapshot of product at order time): `productId, sku, name, unitPrice, quantity, lineTotal`

### Run it

```bash
cd backend
npm install

# Dev (both services, watch mode, single terminal):
npm run start:dev

# …or in two terminals:
npm run start:dev:product
npm run start:dev:order
```

Default ports: product REST `:3001`, product TCP `:4001`, order REST `:3002` (override via `.env`, see `.env.example`).

### Try the cross-service flow

```bash
# List seeded products
curl http://localhost:3001/api/products

# Create a product
curl -X POST http://localhost:3001/api/products -H "Content-Type: application/json" \
  -d '{"name":"USB-C Hub","price":45,"stock":10,"category":"accessories"}'

# Create an order referencing a product id (order-service -> product-service over TCP)
curl -X POST http://localhost:3002/api/orders -H "Content-Type: application/json" \
  -d '{"customerName":"Jane","customerEmail":"jane@mail.com","items":[{"productId":"<PRODUCT_ID>","quantity":3}]}'

# See orders (with product details snapshotted onto each line item)
curl http://localhost:3002/api/orders
```

### API summary

**product-service** (`http://localhost:3001/api`)

| Method | Path | Description |
|--------|------|-------------|
| POST | `/products` | Create product |
| GET | `/products` | List products |
| GET | `/products/:id` | Get one product |
| PATCH | `/products/:id` | Update product |
| DELETE | `/products/:id` | Delete product |

**order-service** (`http://localhost:3002/api`)

| Method | Path | Description |
|--------|------|-------------|
| POST | `/orders` | Create order (validates & reserves stock via product-service) |
| GET | `/orders` | List orders + their product line items |
| GET | `/orders/:id` | Get one order |
| PATCH | `/orders/:id/status` | Update status |
| PATCH | `/orders/:id/cancel` | Cancel order (releases stock) |
| DELETE | `/orders/:id` | Delete order (releases stock) |

---

## 2. Frontend — Dynamic Form Builder

A responsive Next.js app that renders a form **entirely from JSON**.

### Features

- **JSON-driven fields** — the form is an array of field configs. The supplied assignment JSON (Full Name, Email, Gender, Love React?) is the default.
- **Dynamic component by `fieldType`** — a field registry maps `fieldType` → component. Switching `LIST` → `RADIO` (or to `TEXT`, `NUMBER`, `TEXTAREA`, `CHECKBOX`, `EMAIL`) in the **Designer** tab instantly re-renders the correct control with its label, default value, required flag and options.
- **Validation** — built dynamically with Zod + react-hook-form from each field's rules (`required`, `minLength`, `maxLength`, numeric bounds, email).
- **Designer** — edit labels, types, required, defaults, constraints and options live; add/remove/reorder fields; reset to the default JSON.
- **Material UI** — themed, responsive layout (mobile → desktop).
- **Local-storage persistence** — both the schema and submissions are persisted in the browser.

### Run it

```bash
cd frontend
npm install
npm run dev      # http://localhost:3000
```

Then:
- **Form** tab — fill and submit (saved to local storage → **Submissions** tab).
- **Designer** tab — change a field's type from `LIST` to `RADIO` (or rename a label, toggle required) and switch back to the Form tab to see it re-render.
- **JSON** tab — view the live schema driving everything.

---

## Tech

- **Backend:** NestJS 10, `@nestjs/microservices` (TCP), class-validator, RxJS, TypeScript.
- **Frontend:** Next.js 14 (App Router), TypeScript, Material UI 5, react-hook-form, Zod.

## Notes / trade-offs

- Backend persistence is in-memory for zero-config running; the repository interface is the single seam to swap in TypeORM/Prisma.
- TCP transport is used for inter-service communication (no broker required). It can be swapped for Redis/NATS/RabbitMQ by changing the transport in `main.ts` / `orders.module.ts`.
- Order line items snapshot product name/price at order time, so historical orders stay accurate if a product later changes.
