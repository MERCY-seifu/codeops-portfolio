import { Inject, Injectable } from '@nestjs/common';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { ORDER_REPOSITORY } from './order.repository';
import type { OrderRepository } from './order.repository';
import type { Order, OrderStatus } from './order.types';
import {
  InvalidOrderDishError,
  InvalidOrderRestaurantError,
  InvalidOrderStatusError,
  OrderNotFoundError,
} from './order.errors';
import { RESTAURANT_REPOSITORY } from '../restaurants/restaurant.repository';
import type { RestaurantRepository } from '../restaurants/restaurant.repository';
import { DISH_REPOSITORY } from '../dishes/dish.repository';
import type { DishRepository } from '../dishes/dish.repository';
import { PinoLogger } from 'nestjs-pino';
import { requestContext } from '../common/request-context.middleware';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class OrdersService {
  private readonly allowedStatusTransitions: Record<
    OrderStatus,
    readonly OrderStatus[]
  > = {
    PENDING: ['CONFIRMED', 'PREPARING', 'CANCELLED'],
    CONFIRMED: ['PREPARING', 'CANCELLED'],
    PREPARING: ['ON_THE_WAY', 'DELIVERED', 'CANCELLED'],
    ON_THE_WAY: ['DELIVERED', 'CANCELLED'],
    DELIVERED: [],
    CANCELLED: [],
  };

  constructor(
    private readonly logger: PinoLogger,
    @Inject(ORDER_REPOSITORY)
    private readonly repo: OrderRepository,
    @Inject(RESTAURANT_REPOSITORY)
    private readonly restaurants: RestaurantRepository,
    @Inject(DISH_REPOSITORY)
    private readonly dishes: DishRepository,
    private readonly notifications: NotificationsService,
  ) {}

  findAll(status?: OrderStatus): Order[] {
    const requestId = requestContext.getStore()?.requestId;
    this.logger.debug({ requestId, status }, 'listing orders');
    const rows = this.repo.all();
    return status ? rows.filter((order) => order.status === status) : rows;
  }

  findOne(id: number): Order {
    const order = this.repo.byId(id);
    if (!order) {
      throw new OrderNotFoundError(id);
    }
    return order;
  }

  create(dto: CreateOrderDto): Order {
    const requestId = requestContext.getStore()?.requestId;
    if (!this.restaurants.byId(dto.restaurantId)) {
      throw new InvalidOrderRestaurantError(dto.restaurantId);
    }

    const items = dto.items.map((item) => {
      const dish = this.dishes.byId(item.dishId);
      if (!dish || dish.restaurantId !== dto.restaurantId) {
        throw new InvalidOrderDishError(item.dishId, dto.restaurantId);
      }
      return {
        dishId: dish.id,
        name: dish.name,
        quantity: item.quantity,
        unitPriceSantim: dish.priceSantim,
        lineTotalSantim: dish.priceSantim * item.quantity,
      };
    });

    const id = Math.max(0, ...this.repo.all().map((order) => order.id)) + 1;
    const order = this.repo.save({
      id,
      customerName: dto.customerName,
      email: dto.email,
      restaurantId: dto.restaurantId,
      phone: dto.phone,
      isScheduled: dto.isScheduled,
      scheduledFor: dto.scheduledFor,
      items,
      totalSantim: items.reduce(
        (total, item) => total + item.lineTotalSantim,
        0,
      ),
      status: 'PENDING',
    });
    this.logger.info(
      {
        requestId,
        orderId: order.id,
        restaurantId: dto.restaurantId,
        totalSantim: order.totalSantim,
      },
      'order created',
    );
    this.notifications.orderPlaced(order);
    return order;
  }

  updateStatus(id: number, dto: UpdateOrderStatusDto): Order {
    const order = this.findOne(id);
    if (!this.allowedStatusTransitions[order.status].includes(dto.status)) {
      throw new InvalidOrderStatusError(dto.status);
    }

    const updated = this.repo.save({ ...order, status: dto.status });
    const requestId = requestContext.getStore()?.requestId;
    this.logger.warn(
      {
        requestId,
        orderId: id,
        fromStatus: order.status,
        toStatus: dto.status,
      },
      'order status changed',
    );
    this.notifications.orderStatusChanged(updated);
    return updated;
  }

  cancel(id: number): Order {
    const order = this.findOne(id);
    if (!this.allowedStatusTransitions[order.status].includes('CANCELLED')) {
      throw new InvalidOrderStatusError('CANCELLED');
    }
    const updated = this.repo.save({ ...order, status: 'CANCELLED' });
    this.notifications.orderStatusChanged(updated);
    return updated;
  }

  remove(id: number): void {
    if (!this.repo.remove(id)) {
      throw new OrderNotFoundError(id);
    }
  }
}
