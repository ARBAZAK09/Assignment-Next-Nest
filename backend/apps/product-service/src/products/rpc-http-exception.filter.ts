import { ArgumentsHost, Catch, HttpException, RpcExceptionFilter } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { Observable, throwError } from 'rxjs';

/**
 * The product-service reuses HttpExceptions (NotFound/Conflict/…) across both
 * its REST and TCP surfaces. Over TCP, Nest would otherwise collapse them into a
 * generic "Internal server error". This filter serialises the real status code
 * and message onto the wire so the order-service can map them back to the right
 * HTTP response.
 */
@Catch()
export class RpcHttpExceptionFilter implements RpcExceptionFilter {
  catch(exception: unknown, _host: ArgumentsHost): Observable<never> {
    if (exception instanceof HttpException) {
      const response = exception.getResponse();
      const message =
        typeof response === 'string'
          ? response
          : ((response as Record<string, unknown>).message ??
            exception.message);
      return throwError(() => ({
        statusCode: exception.getStatus(),
        message,
      }));
    }

    if (exception instanceof RpcException) {
      return throwError(() => exception.getError());
    }

    return throwError(() => ({
      statusCode: 500,
      message:
        exception instanceof Error ? exception.message : 'Internal RPC error',
    }));
  }
}
