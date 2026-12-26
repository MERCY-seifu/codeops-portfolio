import { Inject, Injectable } from '@nestjs/common';
import { DISH_REPOSITORY } from './dish.repository';
import type { DishRepository } from './dish.repository';
import type { Dish } from './dish.types';
import { CreateDishDto } from './dto/create-dish.dto';
import { DishNotFoundError, InvalidDishRestaurantError } from './dish.errors';
import { RESTAURANT_REPOSITORY } from '../restaurants/restaurant.repository';
import type { RestaurantRepository } from '../restaurants/restaurant.repository';

@Injectable()
export class DishesService {
  constructor(
    @Inject(DISH_REPOSITORY)
    private readonly repo: DishRepository,
    @Inject(RESTAURANT_REPOSITORY)
    private readonly restaurants: RestaurantRepository,
  ) {}

  findAll(restaurantId?: number): Dish[] {
    const rows = this.repo.all();
    return restaurantId
      ? rows.filter((dish) => dish.restaurantId === restaurantId)
      : rows;
  }

  findOne(id: number): Dish {
    const dish = this.repo.byId(id);
    if (!dish) {
      throw new DishNotFoundError(id);
    }
    return dish;
  }

  create(dto: CreateDishDto): Dish {
    if (!this.restaurants.byId(dto.restaurantId)) {
      throw new InvalidDishRestaurantError(dto.restaurantId);
    }

    const id = Math.max(0, ...this.repo.all().map((dish) => dish.id)) + 1;
    return this.repo.save({ ...dto, id });
  }
}
