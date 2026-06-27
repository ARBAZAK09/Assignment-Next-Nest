import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { Order, OrderItem, OrderStatus } from './order.entity';
import { OrdersRepository } from './orders.repository';
import { ProductsClient } from './products.client';
import { CreateOrderDto } from './dto/create-order.dto';

@Injectable()
export class OrdersService {
  private readonly logger = new Logger(OrdersService.name);

  constructor(
    private readonly repo: OrdersRepository,
    private readonly products: ProductsClient,
  ) {}

  /**
   * Create an order from product references.
   *
   * Flow (the inter-service part of the assignment):
   *  1. merge duplicate line items by productId
   *  2. ask product-service to reserve stock for each item (this also validates
   *     existence / active state / availability)
   *  3. snapshot the returned product into an order line item
   *  4. on any failure, release everything already reserved (compensation)
   */
  async create(dto: CreateOrderDto): Promise<Order> {
    const requested = this.mergeItems(dto.items);
    const lineItems: OrderItem[] = [];
    const reserved: { productId: string; quantity: number }[] = [];
    let currency = 'USD';

    try {
      for (const { productId, quantity } of requested) {
        const product = await this.products
          .reserveStock({ productId, quantity })
          .catch((err) => this.rethrow(err, productId));

        currency = product.currency ?? currency;
        reserved.push({ productId, quantity });
        lineItems.push({
          productId: product.id,
          sku: product.sku,
          name: product.name,
          unitPrice: product.price,
          quantity,
          lineTotal: this.round(product.price * quantity),
        });
      }
    } catch (err) {
      await this.compensate(reserved);
      throw err;
    }

    const order = new Order({
      customerName: dto.customerName,
      customerEmail: dto.customerEmail,
      items: lineItems,
      currency,
      totalAmount: this.round(
        lineItems.reduce((sum, item) => sum + item.lineTotal, 0),
      ),
      status: OrderStatus.CONFIRMED,
    });

    return this.repo.create(order);
  }

  findAll(): Promise<Order[]> {
    return this.repo.findAll();
  }

  async findOne(id: string): Promise<Order> {
    const order = await this.repo.findById(id);
    if (!order) {
      throw new NotFoundException(`Order ${id} not found`);
    }
    return order;
  }

  async updateStatus(id: string, status: OrderStatus): Promise<Order> {
    const order = await this.findOne(id);
    order.status = status;
    order.updatedAt = new Date().toISOString();
    return this.repo.save(order);
  }

  /**
   * Cancel an order and release the reserved stock back to product-service.
   */
  async cancel(id: string): Promise<Order> {
    const order = await this.findOne(id);
    if (order.status === OrderStatus.CANCELLED) {
      return order;
    }
    await this.compensate(
      order.items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
    );
    order.status = OrderStatus.CANCELLED;
    order.updatedAt = new Date().toISOString();
    return this.repo.save(order);
  }

  async remove(id: string): Promise<{ id: string; deleted: boolean }> {
    const order = await this.findOne(id);
    if (order.status !== OrderStatus.CANCELLED) {
      await this.compensate(
        order.items.map((i) => ({
          productId: i.productId,
          quantity: i.quantity,
        })),
      );
    }
    const deleted = await this.repo.remove(id);
    return { id, deleted };
  }

  // --- helpers -------------------------------------------------------------

  private mergeItems(
    items: { productId: string; quantity: number }[],
  ): { productId: string; quantity: number }[] {
    const map = new Map<string, number>();
    for (const { productId, quantity } of items) {
      map.set(productId, (map.get(productId) ?? 0) + quantity);
    }
    return [...map.entries()].map(([productId, quantity]) => ({
      productId,
      quantity,
    }));
  }

  private async compensate(
    reserved: { productId: string; quantity: number }[],
  ): Promise<void> {
    for (const item of reserved) {
      try {
        await this.products.releaseStock(item);
      } catch (err) {
        // Best-effort rollback; log and continue so one failure doesn't block
        // releasing the rest.
        this.logger.error(
          `Failed to release stock for ${item.productId}: ${String(err)}`,
        );
      }
    }
  }

  /** Map a microservice transport error onto an appropriate HTTP exception. */
  private rethrow(err: any, productId: string): never {
    const message: string =
      err?.message ?? err?.error ?? 'product-service call failed';
    const status: number = err?.status ?? err?.statusCode ?? 0;

    if (status === 404 || /not found/i.test(message)) {
      throw new NotFoundException(`Product ${productId}: ${message}`);
    }
    if (status === 409 || /insufficient stock/i.test(message)) {
      throw new ConflictException(message);
    }
    throw new BadRequestException(message);
  }

  private round(value: number): number {
    return Math.round((value + Number.EPSILON) * 100) / 100;
  }
}
