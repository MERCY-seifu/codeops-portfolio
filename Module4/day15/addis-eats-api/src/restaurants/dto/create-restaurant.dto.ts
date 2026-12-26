import { IsBoolean, IsIn, IsOptional, IsString, Length } from 'class-validator';
import { AREAS } from '../restaurant.types';
import type { Area } from '../restaurant.types';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateRestaurantDto {
  /** The restaurant name displayed to customers. @example "Habesha Kitchen" */
  @ApiProperty({ example: 'Habesha Kitchen', minLength: 2, maxLength: 80 })
  @IsString()
  @Length(2, 80)
  name!: string;

  /** One of the four Addis Ababa delivery areas. @example "Bole" */
  @ApiProperty({ example: 'Bole', enum: AREAS })
  @IsIn(AREAS)
  area!: Area;

  /** Whether the restaurant is currently accepting orders. @example true */
  @ApiPropertyOptional({ example: true, default: true })
  @IsBoolean()
  @IsOptional()
  isOpen?: boolean;
}
