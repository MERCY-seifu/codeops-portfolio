export class DishNotFoundError extends Error {
  constructor(id: number) {
    super(`Dish ${id} was not found`);
  }
}

export class InvalidDishRestaurantError extends Error {
  constructor(restaurantId: number) {
    super(`Restaurant ${restaurantId} was not found`);
  }
}
