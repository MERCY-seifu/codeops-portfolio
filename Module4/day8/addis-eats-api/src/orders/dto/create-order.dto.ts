import { Transform, Type } from 'class-transformer';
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
  Validate,
  ValidateNested,
} from 'class-validator';
import { IsTeleBirrNumber } from '../../common/validators/is-telebirr-number.validator';
import {
  ScheduledNeedsTime,
} from '../../common/validators/scheduled-needs-time.validator';

export class CreateOrderItemDto {
  @IsInt()
  @Min(1)
  dishId!: number;

  @IsInt()
  @Min(1)
  quantity!: number;
}

export class CreateOrderDto {
  @IsString()
  @Length(2, 80)
  customerName!: string;

  @IsInt()
  @Min(1)
  restaurantId!: number;

  @IsOptional()
  @IsTeleBirrNumber()
  phone?: string;

  @IsBoolean()
  @IsOptional()
  isScheduled?: boolean;

  @IsOptional()
  @Transform(({ value }) =>
    value === undefined || value === null || value instanceof Date
      ? value
      : new Date(value),
  )
  @IsDate()
  @Validate(ScheduledNeedsTime)
  scheduledFor?: Date;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateOrderItemDto)
  items!: CreateOrderItemDto[];
}
