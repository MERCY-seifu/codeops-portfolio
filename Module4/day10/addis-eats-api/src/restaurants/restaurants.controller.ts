import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
} from '@nestjs/common';
import { CreateRestaurantDto } from './dto/create-restaurant.dto';
import type { Area, Restaurant } from './restaurant.types';
import { RestaurantsService } from './restaurants.service';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';

@ApiTags('restaurants')
@Controller('restaurants')
export class RestaurantsController {
  constructor(private readonly restaurants: RestaurantsService) {}

  @Get('open')
  @ApiOperation({ summary: 'List restaurants that are currently open' })
  @ApiOkResponse({ description: 'Open restaurants' })
  findOpen(): Restaurant[] {
    return this.restaurants.findOpen();
  }

  @Get()
  @ApiOperation({
    summary: 'List restaurants, optionally filtered by delivery area',
  })
  @ApiOkResponse({ description: 'Matching restaurants' })
  @ApiBadRequestResponse({ description: 'Invalid area filter' })
  findAll(@Query('area') area?: Area): Restaurant[] {
    return this.restaurants.findAll(area);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get one restaurant by id' })
  @ApiOkResponse({ description: 'Restaurant found' })
  @ApiNotFoundResponse({ description: 'No restaurant with that id' })
  findOne(@Param('id', ParseIntPipe) id: number): Restaurant {
    return this.restaurants.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a restaurant' })
  @ApiCreatedResponse({ description: 'Restaurant created', type: Object })
  @ApiBadRequestResponse({ description: 'Validation failed' })
  @ApiConflictResponse({
    description: 'A restaurant with the submitted name exists',
  })
  create(@Body() dto: CreateRestaurantDto): Restaurant {
    return this.restaurants.create(dto);
  }
}
