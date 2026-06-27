import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { ProductServiceModule } from './product-service.module';

/**
 * The product-service is a *hybrid* application:
 *  - it exposes a REST API (for direct CRUD / admin usage), and
 *  - it listens as a TCP microservice so the order-service can query products.
 */
async function bootstrap() {
  const HTTP_PORT = Number(process.env.PRODUCT_HTTP_PORT ?? 3001);
  const TCP_HOST = process.env.PRODUCT_TCP_HOST ?? '127.0.0.1';
  const TCP_PORT = Number(process.env.PRODUCT_TCP_PORT ?? 4001);

  const app = await NestFactory.create(ProductServiceModule);

  app.enableCors();
  app.setGlobalPrefix('api');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Attach the TCP microservice transport to the same Nest instance.
  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.TCP,
    options: { host: TCP_HOST, port: TCP_PORT },
  });

  await app.startAllMicroservices();
  await app.listen(HTTP_PORT);

  Logger.log(
    `product-service REST ready on http://localhost:${HTTP_PORT}/api`,
    'Bootstrap',
  );
  Logger.log(
    `product-service TCP microservice listening on ${TCP_HOST}:${TCP_PORT}`,
    'Bootstrap',
  );
}
bootstrap();
