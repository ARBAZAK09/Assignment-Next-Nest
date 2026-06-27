import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { StockChangePayload } from '@app/contracts';
import { Product } from './product.entity';
import { ProductsRepository } from './products.repository';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class ProductsService {
  constructor(private readonly repo: ProductsRepository) {}

  async create(dto: CreateProductDto): Promise<Product> {
    if (dto.sku) {
      const all = await this.repo.findAll();
      if (all.some((p) => p.sku.toLowerCase() === dto.sku!.toLowerCase())) {
        throw new ConflictException(`SKU "${dto.sku}" already exists`);
      }
    }
    return this.repo.create(new Product(dto));
  }

  findAll(): Promise<Product[]> {
    return this.repo.findAll();
  }

  async findOne(id: string): Promise<Product> {
    const product = await this.repo.findById(id);
    if (!product) {
      throw new NotFoundException(`Product ${id} not found`);
    }
    return product;
  }

  findManyByIds(ids: string[]): Promise<Product[]> {
    return this.repo.findByIds(ids);
  }

  async update(id: string, dto: UpdateProductDto): Promise<Product> {
    const product = await this.findOne(id);
    Object.assign(product, dto, { updatedAt: new Date().toISOString() });
    return this.repo.save(product);
  }

  async remove(id: string): Promise<{ id: string; deleted: boolean }> {
    await this.findOne(id);
    const deleted = await this.repo.remove(id);
    return { id, deleted };
  }

  /**
   * Decrement stock for an order. Throws if the product is missing/inactive or
   * there is not enough stock — this is the cross-service inventory guard.
   */
  async reserveStock({
    productId,
    quantity,
  }: StockChangePayload): Promise<Product> {
    if (quantity <= 0) {
      throw new BadRequestException('quantity must be greater than 0');
    }
    const product = await this.findOne(productId);
    if (!product.isActive) {
      throw new BadRequestException(`Product ${productId} is not active`);
    }
    if (product.stock < quantity) {
      throw new ConflictException(
        `Insufficient stock for ${product.name}: requested ${quantity}, available ${product.stock}`,
      );
    }
    product.stock -= quantity;
    product.updatedAt = new Date().toISOString();
    return this.repo.save(product);
  }

  /** Compensating action — used if an order fails after stock was reserved. */
  async releaseStock({
    productId,
    quantity,
  }: StockChangePayload): Promise<Product> {
    const product = await this.findOne(productId);
    product.stock += Math.max(0, quantity);
    product.updatedAt = new Date().toISOString();
    return this.repo.save(product);
  }
}
