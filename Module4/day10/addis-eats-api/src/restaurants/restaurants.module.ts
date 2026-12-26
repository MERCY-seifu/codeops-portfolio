import { Module } from '@nestjs/common';
import { RestaurantsController } from './restaurants.controller';
import { RestaurantsService } from './restaurants.service';
import {
  InMemoryRestaurantRepository,
  RESTAURANT_REPOSITORY,
} from './restaurant.repository';

@Module({
  controllers: [RestaurantsController],
  providers: [
    RestaurantsService,
    {
      provide: RESTAURANT_REPOSITORY,
      useClass: InMemoryRestaurantRepository,
    },
  ],
  exports: [RestaurantsService, RESTAURANT_REPOSITORY],
})
export class RestaurantsModule {}
