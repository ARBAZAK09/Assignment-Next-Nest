import { Module } from '@nestjs/common';
import { ProductsService } from './products.service';
import { ProductsRepository } from './products.repository';
import { ProductsController } from './products.controller';
import { ProductsMessagesController } from './products.messages.controller';

@Module({
  controllers: [ProductsController, ProductsMessagesController],
  providers: [ProductsService, ProductsRepository],
})
export class ProductsModule {}
