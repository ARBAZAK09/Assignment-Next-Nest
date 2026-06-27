import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { PRODUCT_SERVICE } from '@app/contracts';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';
import { OrdersRepository } from './orders.repository';
import { ProductsClient } from './products.client';

@Module({
  imports: [
    // Register the TCP client used to talk to the product-service.
    ClientsModule.registerAsync([
      {
        name: PRODUCT_SERVICE,
        useFactory: () => ({
          transport: Transport.TCP,
          options: {
            host: process.env.PRODUCT_TCP_HOST ?? '127.0.0.1',
            port: Number(process.env.PRODUCT_TCP_PORT ?? 4001),
          },
        }),
      },
    ]),
  ],
  controllers: [OrdersController],
  providers: [OrdersService, OrdersRepository, ProductsClient],
})
export class OrdersModule {}
