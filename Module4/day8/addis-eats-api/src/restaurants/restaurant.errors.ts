export class RestaurantNotFoundError extends Error {
  constructor(id: number) {
    super(`Restaurant ${id} was not found`);
  }
}

export class RestaurantConflictError extends Error {
  constructor(name: string) {
    super(`A restaurant named "${name}" already exists`);
  }
}
