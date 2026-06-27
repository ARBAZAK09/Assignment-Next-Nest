import { Injectable } from '@nestjs/common';
import { Order } from './order.entity';

/** In-memory order store (swappable for a real DB, same as ProductsRepository). */
@Injectable()
export class OrdersRepository {
  private readonly store = new Map<string, Order>();

  async create(order: Order): Promise<Order> {
    this.store.set(order.id, order);
    return order;
  }

  async findAll(): Promise<Order[]> {
    return [...this.store.values()].sort((a, b) =>
      a.createdAt < b.createdAt ? 1 : -1,
    );
  }

  async findById(id: string): Promise<Order | undefined> {
    return this.store.get(id);
  }

  async save(order: Order): Promise<Order> {
    this.store.set(order.id, order);
    return order;
  }

  async remove(id: string): Promise<boolean> {
    return this.store.delete(id);
  }
}
