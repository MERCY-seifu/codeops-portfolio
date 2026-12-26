import { IsIn } from 'class-validator';
import { ORDER_STATUSES, type OrderStatus } from '../order.types';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateOrderStatusDto {
  /** Next order status. @example "CONFIRMED" */
  @ApiProperty({ example: 'CONFIRMED', enum: ORDER_STATUSES })
  @IsIn(ORDER_STATUSES)
  status!: OrderStatus;
}
