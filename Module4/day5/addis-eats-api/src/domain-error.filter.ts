import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
} from '@nestjs/common';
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

@Catch(
  RestaurantNotFoundError,
  RestaurantConflictError,
  DishNotFoundError,
  InvalidDishRestaurantError,
  OrderNotFoundError,
  InvalidOrderRestaurantError,
  InvalidOrderDishError,
  InvalidOrderStatusError,
)
export class DomainErrorFilter implements ExceptionFilter {
  catch(
    error:
      | RestaurantNotFoundError
      | RestaurantConflictError
      | DishNotFoundError
      | InvalidDishRestaurantError
      | OrderNotFoundError
      | InvalidOrderRestaurantError
      | InvalidOrderDishError
      | InvalidOrderStatusError,
    host: ArgumentsHost,
  ): void {
    const response = host.switchToHttp().getResponse<{
      status: (statusCode: number) => {
        json: (body: { statusCode: number; message: string }) => void;
      };
    }>();
    const statusCode =
      error instanceof RestaurantConflictError
        ? 409
        : error instanceof InvalidOrderStatusError
          ? 409
          : error instanceof InvalidDishRestaurantError ||
              error instanceof InvalidOrderRestaurantError ||
              error instanceof InvalidOrderDishError
            ? 400
            : 404;

    response.status(statusCode).json({
      statusCode,
      message: error.message,
    });
  }
}
