import { Controller, UseFilters } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import {
  FindManyPayload,
  PRODUCT_PATTERNS,
  StockChangePayload,
} from '@app/contracts';
import { ProductsService } from './products.service';
import { RpcHttpExceptionFilter } from './rpc-http-exception.filter';

/**
 * TCP transport surface. These handlers are what the order-service calls over
 * the wire. They mirror a subset of the REST surface plus stock operations.
 */
@UseFilters(new RpcHttpExceptionFilter())
@Controller()
export class ProductsMessagesController {
  constructor(private readonly products: ProductsService) {}

  @MessagePattern(PRODUCT_PATTERNS.FIND_ONE)
  findOne(@Payload() id: string) {
    return this.products.findOne(id);
  }

  @MessagePattern(PRODUCT_PATTERNS.FIND_MANY)
  findMany(@Payload() payload: FindManyPayload) {
    return this.products.findManyByIds(payload.ids);
  }

  @MessagePattern(PRODUCT_PATTERNS.RESERVE_STOCK)
  reserveStock(@Payload() payload: StockChangePayload) {
    return this.products.reserveStock(payload);
  }

  @MessagePattern(PRODUCT_PATTERNS.RELEASE_STOCK)
  releaseStock(@Payload() payload: StockChangePayload) {
    return this.products.releaseStock(payload);
  }
}
