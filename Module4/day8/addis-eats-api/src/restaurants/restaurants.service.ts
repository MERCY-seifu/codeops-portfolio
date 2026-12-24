import { Inject, Injectable } from '@nestjs/common';
import { CreateRestaurantDto } from './dto/create-restaurant.dto';
import { RESTAURANT_REPOSITORY } from './restaurant.repository';
import type { RestaurantRepository } from './restaurant.repository';
import type { Area, Restaurant } from './restaurant.types';
import {
  RestaurantConflictError,
  RestaurantNotFoundError,
} from './restaurant.errors';

@Injectable()
export class RestaurantsService {
  constructor(
    @Inject(RESTAURANT_REPOSITORY)
    private readonly repo: RestaurantRepository,
  ) {}

  findAll(area?: Area): Restaurant[] {
    const rows = this.repo.all();
    return area ? rows.filter((restaurant) => restaurant.area === area) : rows;
  }

  findOpen(): Restaurant[] {
    return this.repo.all().filter((restaurant) => restaurant.isOpen);
  }

  findOne(id: number): Restaurant {
    const restaurant = this.repo.byId(id);
    if (!restaurant) {
      throw new RestaurantNotFoundError(id);
    }
    return restaurant;
  }

  create(dto: CreateRestaurantDto): Restaurant {
    const duplicate = this.repo
      .all()
      .some(
        (restaurant) =>
          restaurant.name.toLowerCase() === dto.name.toLowerCase(),
      );
    if (duplicate) {
      throw new RestaurantConflictError(dto.name);
    }

    const id =
      Math.max(0, ...this.repo.all().map((restaurant) => restaurant.id)) + 1;
    return this.repo.save({
      ...dto,
      id,
      isOpen: dto.isOpen ?? true,
    });
  }
}
