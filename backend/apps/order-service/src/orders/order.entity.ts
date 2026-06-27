import { randomUUID } from 'crypto';

export enum OrderStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  SHIPPED = 'SHIPPED',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED',
}

/**
 * A line item is a *snapshot* of the product at order time. Storing the name and
 * unit price on the order (rather than only a productId reference) keeps the
 * order historically accurate even if the product later changes or is deleted.
 */
export interface OrderItem {
  productId: string;
  sku: string;
  name: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export class Order {
  id: string;
  customerName: string;
  customerEmail: string;
  items: OrderItem[];
  currency: string;
  totalAmount: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;

  constructor(partial: Partial<Order>) {
    const now = new Date().toISOString();
    this.id = partial.id ?? randomUUID();
    this.customerName = partial.customerName ?? '';
    this.customerEmail = partial.customerEmail ?? '';
    this.items = partial.items ?? [];
    this.currency = partial.currency ?? 'USD';
    this.totalAmount = partial.totalAmount ?? 0;
    this.status = partial.status ?? OrderStatus.PENDING;
    this.createdAt = partial.createdAt ?? now;
    this.updatedAt = partial.updatedAt ?? now;
  }
}
