import { randomUUID } from 'crypto';
import { ProductContract } from '@app/contracts';

/**
 * Product domain model.
 *
 * The schema is intentionally broad to cover common e-commerce scenarios:
 * identity (id/sku), pricing (price/currency), inventory (stock), catalogue
 * grouping (category), a soft-delete style flag (isActive) and audit timestamps.
 */
export class Product implements ProductContract {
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

  constructor(partial: Partial<Product>) {
    const now = new Date().toISOString();
    this.id = partial.id ?? randomUUID();
    this.name = partial.name ?? '';
    this.description = partial.description ?? '';
    this.sku = partial.sku ?? `SKU-${this.id.slice(0, 8).toUpperCase()}`;
    this.price = partial.price ?? 0;
    this.currency = partial.currency ?? 'USD';
    this.stock = partial.stock ?? 0;
    this.category = partial.category ?? 'general';
    this.isActive = partial.isActive ?? true;
    this.createdAt = partial.createdAt ?? now;
    this.updatedAt = partial.updatedAt ?? now;
  }
}
