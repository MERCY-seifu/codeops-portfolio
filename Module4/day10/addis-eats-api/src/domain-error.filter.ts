import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { PinoLogger } from 'nestjs-pino';
import { requestContext } from './common/request-context.middleware';
import {
  RestaurantConflictError,
  RestaurantNotFoundError,
} from './restaurants/restaurant.errors';
import {
  DishNotFoundError,
  InvalidDishRestaurantError,
} from './dishes/dish.errors';
import {
  InvalidOrderDishError,
  InvalidOrderRestaurantError,
  InvalidOrderStatusError,
  OrderNotFoundError,
} from './orders/order.errors';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  constructor(private readonly logger: PinoLogger) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const { status, message } = this.translate(exception);

    if (status >= 500) {
      const requestId = requestContext.getStore()?.requestId;
      this.logger.error(
        {
          requestId,
          path: request.originalUrl ?? request.url,
          statusCode: status,
          stack: exception instanceof Error ? exception.stack : undefined,
        },
        'request failed',
      );
    }

    const requestId = request.headers['x-request-id'];
    response.status(status).json({
      statusCode: status,
      message,
      path: request.originalUrl ?? request.url,
      timestamp: new Date().toISOString(),
      requestId: Array.isArray(requestId)
        ? (requestId[0] ?? null)
        : (requestId ?? null),
    });
  }

  private translate(exception: unknown): {
    status: number;
    message: unknown;
  } {
    if (exception instanceof HttpException) {
      const body = exception.getResponse();
      return {
        status: exception.getStatus(),
        message:
          typeof body === 'object' && body !== null && 'message' in body
            ? body.message
            : exception.message,
      };
    }
    if (
      exception instanceof RestaurantNotFoundError ||
      exception instanceof DishNotFoundError ||
      exception instanceof OrderNotFoundError
    ) {
      return { status: 404, message: exception.message };
    }
    if (
      exception instanceof RestaurantConflictError ||
      exception instanceof InvalidOrderStatusError
    ) {
      return { status: 409, message: exception.message };
    }
    if (
      exception instanceof InvalidDishRestaurantError ||
      exception instanceof InvalidOrderRestaurantError ||
      exception instanceof InvalidOrderDishError
    ) {
      return { status: 400, message: exception.message };
    }
    return { status: 500, message: 'Internal server error' };
  }
}

export { AllExceptionsFilter as DomainErrorFilter };
