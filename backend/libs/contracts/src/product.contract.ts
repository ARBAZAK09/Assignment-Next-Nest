/** Public shape of a product as seen across services. */
export interface ProductContract {
  id: string;
  name: string;
  description: string;
  sku: string;
  price: number;
  currency: string;
  stock: number;
  category: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

/** Payload for the RESERVE_STOCK / RELEASE_STOCK patterns. */
export interface StockChangePayload {
  productId: string;
  quantity: number;
}

/** Payload for FIND_MANY. */
export interface FindManyPayload {
  ids: string[];
}
