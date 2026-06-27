import { Injectable } from '@nestjs/common';
import { Product } from './product.entity';

/**
 * In-memory repository.
 *
 * Kept deliberately behind a thin, async interface so it can be swapped for a
 * TypeORM/Prisma-backed implementation without touching the service layer.
 * Seeded with a couple of products so the API is useful immediately.
 */
@Injectable()
export class ProductsRepository {
  private readonly store = new Map<string, Product>();

  constructor() {
    this.seed();
  }

  async create(product: Product): Promise<Product> {
    this.store.set(product.id, product);
    return product;
  }

  async findAll(): Promise<Product[]> {
    return [...this.store.values()].sort((a, b) =>
      a.createdAt < b.createdAt ? 1 : -1,
    );
  }

  async findById(id: string): Promise<Product | undefined> {
    return this.store.get(id);
  }

  async findByIds(ids: string[]): Promise<Product[]> {
    return ids
      .map((id) => this.store.get(id))
      .filter((p): p is Product => Boolean(p));
  }

  async save(product: Product): Promise<Product> {
    this.store.set(product.id, product);
    return product;
  }

  async remove(id: string): Promise<boolean> {
    return this.store.delete(id);
  }

  private seed() {
    const samples: Partial<Product>[] = [
      {
        name: 'Mechanical Keyboard',
        description: 'Hot-swappable 75% mechanical keyboard',
        sku: 'KB-75-001',
        price: 119.99,
        stock: 50,
        category: 'peripherals',
      },
      {
        name: 'Wireless Mouse',
        description: 'Ergonomic wireless mouse, 4000 DPI',
        sku: 'MO-WL-002',
        price: 39.5,
        stock: 120,
        category: 'peripherals',
      },
    ];
    for (const s of samples) {
      const product = new Product(s);
      this.store.set(product.id, product);
    }
  }
}
