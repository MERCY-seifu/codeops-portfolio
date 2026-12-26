import { Transform, TransformFnParams, Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsBoolean,
  IsArray,
  IsDate,
  IsInt,
  IsOptional,
  IsString,
  Length,
  Min,
  IsEmail,
  Validate,
  ValidateNested,
} from 'class-validator';
import { IsTeleBirrNumber } from '../../common/validators/is-telebirr-number.validator';
import { ScheduledNeedsTime } from '../../common/validators/scheduled-needs-time.validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateOrderItemDto {
  /** Existing dish id. @example 1 */
  @ApiProperty({ example: 1, minimum: 1 })
  @IsInt()
  @Min(1)
  dishId!: number;

  /** Number of portions. @example 2 */
  @ApiProperty({ example: 2, minimum: 1 })
  @IsInt()
  @Min(1)
  quantity!: number;
}

export class CreateOrderDto {
  /** Customer name. @example "Mekdes Kebede" */
  @ApiProperty({ example: 'Mekdes Kebede', minLength: 2, maxLength: 80 })
  @IsString()
  @Length(2, 80)
  customerName!: string;

  /** Customer email for the transactional confirmation. @example "almaz@example.et" */
  @ApiPropertyOptional({ example: 'almaz@example.et', format: 'email' })
  @IsOptional()
  @IsEmail()
  email?: string;

  /** Existing restaurant id. @example 1 */
  @ApiProperty({ example: 1, minimum: 1 })
  @IsInt()
  @Min(1)
  restaurantId!: number;

  /** Optional TeleBirr number. @example "0912345678" */
  @ApiPropertyOptional({ example: '0912345678', format: 'phone' })
  @IsOptional()
  @IsTeleBirrNumber()
  phone?: string;

  /** Schedule the order for later. @example false */
  @ApiPropertyOptional({ example: false })
  @IsBoolean()
  @IsOptional()
  isScheduled?: boolean;

  /** Required when isScheduled is true. @example "2026-12-27T18:00:00.000Z" */
  @ApiPropertyOptional({
    example: '2026-12-27T18:00:00.000Z',
    type: String,
    format: 'date-time',
  })
  @IsOptional()
  @Transform(({ value }: TransformFnParams): unknown => {
    if (value instanceof Date) return value;
    if (typeof value === 'string' || typeof value === 'number') {
      return new Date(value);
    }
    return value;
  })
  @IsDate()
  @Validate(ScheduledNeedsTime)
  scheduledFor?: Date;

  /** One or more dishes to order. @example [{"dishId":1,"quantity":2}] */
  @ApiProperty({
    type: [CreateOrderItemDto],
    minItems: 1,
    example: [{ dishId: 1, quantity: 2 }],
  })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateOrderItemDto)
  items!: CreateOrderItemDto[];
}
