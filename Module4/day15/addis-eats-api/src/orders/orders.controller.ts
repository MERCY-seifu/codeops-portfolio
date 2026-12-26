import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import type { Order, OrderStatus } from './order.types';
import { OrdersService } from './orders.service';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';

@ApiTags('orders')
@Controller('orders')
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Get()
  @ApiOperation({
    summary: 'List orders, newest first, optionally filtered by status',
  })
  @ApiOkResponse({ description: 'Matching orders' })
  @ApiBadRequestResponse({ description: 'Invalid status filter' })
  findAll(@Query('status') status?: OrderStatus): Order[] {
    return this.orders.findAll(status);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get one order by id' })
  @ApiOkResponse({ description: 'Order found' })
  @ApiNotFoundResponse({ description: 'No order with that id' })
  findOne(@Param('id', ParseIntPipe) id: number): Order {
    return this.orders.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Place an order' })
  @ApiCreatedResponse({ description: 'Order created', type: Object })
  @ApiBadRequestResponse({
    description: 'Validation failed or a line references an invalid dish',
  })
  @ApiConflictResponse({ description: 'The restaurant is closed' })
  create(@Body() dto: CreateOrderDto): Order {
    return this.orders.create(dto);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Move an order to a valid next status' })
  @ApiOkResponse({ description: 'Order status updated', type: Object })
  @ApiBadRequestResponse({ description: 'Validation failed' })
  @ApiConflictResponse({ description: 'Status transition is not allowed' })
  @ApiNotFoundResponse({ description: 'No order with that id' })
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateOrderStatusDto,
  ): Order {
    return this.orders.updateStatus(id, dto);
  }

  @Patch(':id/cancel')
  @ApiOperation({ summary: 'Cancel an order if cancellation is allowed' })
  @ApiOkResponse({ description: 'Order cancelled', type: Object })
  @ApiConflictResponse({
    description: 'Cancellation is not allowed for the current status',
  })
  @ApiNotFoundResponse({ description: 'No order with that id' })
  cancel(@Param('id', ParseIntPipe) id: number): Order {
    return this.orders.cancel(id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete an order by id' })
  @ApiNoContentResponse({ description: 'Order deleted' })
  @ApiNotFoundResponse({ description: 'No order with that id' })
  remove(@Param('id', ParseIntPipe) id: number): void {
    return this.orders.remove(id);
  }
}
