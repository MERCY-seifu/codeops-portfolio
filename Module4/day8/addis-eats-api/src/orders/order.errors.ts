export class OrderNotFoundError extends Error {
  constructor(id: number) {
    super(`Order ${id} was not found`);
  }
}

export class InvalidOrderRestaurantError extends Error {
  constructor(id: number) {
    super(`Restaurant ${id} was not found`);
  }
}

export class InvalidOrderDishError extends Error {
  constructor(dishId: number, restaurantId: number) {
    super(`Dish ${dishId} is not available for restaurant ${restaurantId}`);
  }
}

export class InvalidOrderStatusError extends Error {
  constructor(status: string) {
    super(`Cannot change an order to ${status}`);
  }
}
