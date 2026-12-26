import { IsInt, IsString, Length, Min, Validate } from 'class-validator';
import { IsSantimConstraint } from '../../common/validators/is-santim.constraint';
import { ApiProperty } from '@nestjs/swagger';

export class CreateDishDto {
  /** Menu item name. @example "Doro Wat" */
  @ApiProperty({ example: 'Doro Wat', minLength: 2, maxLength: 80 })
  @IsString()
  @Length(2, 80)
  name!: string;

  /** Whole santim. 24000 is 240.00 ETB. @example 24000 */
  @ApiProperty({
    example: 24000,
    description: 'Whole santim; 24000 is 240.00 ETB.',
  })
  @Validate(IsSantimConstraint)
  priceSantim!: number;

  /** Existing restaurant id. @example 1 */
  @ApiProperty({ example: 1, minimum: 1 })
  @IsInt()
  @Min(1)
  restaurantId!: number;
}
