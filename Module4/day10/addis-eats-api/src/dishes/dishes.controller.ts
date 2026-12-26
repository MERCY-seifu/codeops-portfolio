import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
} from '@nestjs/common';
import { CreateDishDto } from './dto/create-dish.dto';
import type { Dish } from './dish.types';
import { DishesService } from './dishes.service';
import {
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';

@ApiTags('dishes')
@Controller('dishes')
export class DishesController {
  constructor(private readonly dishes: DishesService) {}

  @Get()
  @ApiOperation({
    summary: 'List dishes, optionally filtered by restaurant id',
  })
  @ApiOkResponse({ description: 'Matching dishes' })
  @ApiBadRequestResponse({ description: 'Invalid restaurant id' })
  findAll(
    @Query('restaurantId', new ParseIntPipe({ optional: true }))
    restaurantId?: number,
  ): Dish[] {
    return this.dishes.findAll(restaurantId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get one dish by id' })
  @ApiOkResponse({ description: 'Dish found' })
  @ApiNotFoundResponse({ description: 'No dish with that id' })
  findOne(@Param('id', ParseIntPipe) id: number): Dish {
    return this.dishes.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Add a dish to a restaurant menu' })
  @ApiCreatedResponse({ description: 'Dish created', type: Object })
  @ApiBadRequestResponse({
    description: 'Validation failed or restaurant is invalid',
  })
  create(@Body() dto: CreateDishDto): Dish {
    return this.dishes.create(dto);
  }
}
