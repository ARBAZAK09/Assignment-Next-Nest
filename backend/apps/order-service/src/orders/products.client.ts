import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import {
  PRODUCT_PATTERNS,
  PRODUCT_SERVICE,
  ProductContract,
  StockChangePayload,
} from '@app/contracts';

/**
 * Thin, typed wrapper around the product-service ClientProxy. Converts the
 * RxJS Observable transport into Promises and centralises the message patterns
 * so the OrdersService stays free of transport details.
 */
@Injectable()
export class ProductsClient {
  constructor(
    @Inject(PRODUCT_SERVICE) private readonly client: ClientProxy,
  ) {}

  findOne(productId: string): Promise<ProductContract> {
    return firstValueFrom(
      this.client.send<ProductContract>(PRODUCT_PATTERNS.FIND_ONE, productId),
    );
  }

  findMany(ids: string[]): Promise<ProductContract[]> {
    return firstValueFrom(
      this.client.send<ProductContract[]>(PRODUCT_PATTERNS.FIND_MANY, { ids }),
    );
  }

  reserveStock(payload: StockChangePayload): Promise<ProductContract> {
    return firstValueFrom(
      this.client.send<ProductContract>(
        PRODUCT_PATTERNS.RESERVE_STOCK,
        payload,
      ),
    );
  }

  releaseStock(payload: StockChangePayload): Promise<ProductContract> {
    return firstValueFrom(
      this.client.send<ProductContract>(
        PRODUCT_PATTERNS.RELEASE_STOCK,
        payload,
      ),
    );
  }
}
