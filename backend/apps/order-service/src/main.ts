import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { OrderServiceModule } from './order-service.module';

/**
 * The order-service exposes a REST API. To create an order it reaches out to
 * the product-service over TCP (see ProductsClient) to validate products and
 * reserve stock — this is the inter-service communication required by the task.
 */
async function bootstrap() {
  const HTTP_PORT = Number(process.env.ORDER_HTTP_PORT ?? 3002);

  const app = await NestFactory.create(OrderServiceModule);

  app.enableCors();
  app.setGlobalPrefix('api');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  await app.listen(HTTP_PORT);
  Logger.log(
    `order-service REST ready on http://localhost:${HTTP_PORT}/api`,
    'Bootstrap',
  );
}
bootstrap();
