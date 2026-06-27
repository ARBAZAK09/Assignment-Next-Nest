/**
 * TCP message patterns exposed by the product-service microservice.
 * The order-service uses these to talk to products over the wire.
 */
export const PRODUCT_PATTERNS = {
  FIND_ONE: 'product.findOne',
  FIND_MANY: 'product.findMany',
  RESERVE_STOCK: 'product.reserveStock',
  RELEASE_STOCK: 'product.releaseStock',
} as const;

/** Injection token for the product-service ClientProxy in the order-service. */
export const PRODUCT_SERVICE = 'PRODUCT_SERVICE';
