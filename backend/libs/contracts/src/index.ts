/**
 * Shared contracts between the product-service and order-service.
 *
 * Keeping the transport "message patterns" and the cross-service DTO shapes in a
 * single library means both microservices agree on the wire format at compile
 * time. If a pattern name or payload changes, both apps fail to build together.
 */
export * from './product.patterns';
export * from './product.contract';
