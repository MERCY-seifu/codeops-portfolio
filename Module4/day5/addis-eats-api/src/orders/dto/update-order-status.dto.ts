import { IsIn } from 'class-validator';
import { ORDER_STATUSES, type OrderStatus } from '../order.types';

export class UpdateOrderStatusDto {
  @IsIn(ORDER_STATUSES)
  status!: OrderStatus;
}
