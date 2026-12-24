import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';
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
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const { status, message } = this.translate(exception);

    if (status >= 500) {
      this.logger.error(
        exception instanceof Error ? exception.stack : String(exception),
      );
    }

    const requestId = request.headers['x-request-id'];
    response.status(status).json({
      statusCode: status,
      message,
      path: request.originalUrl ?? request.url,
      timestamp: new Date().toISOString(),
      requestId: Array.isArray(requestId) ? requestId[0] ?? null : requestId ?? null,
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
            ? (body as { message: unknown }).message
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
