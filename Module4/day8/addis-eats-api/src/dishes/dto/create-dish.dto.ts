import { IsInt, IsString, Length, Min, Validate } from 'class-validator';
import { IsSantimConstraint } from '../../common/validators/is-santim.constraint';

export class CreateDishDto {
  @IsString()
  @Length(2, 80)
  name!: string;

  @Validate(IsSantimConstraint)
  priceSantim!: number;

  @IsInt()
  @Min(1)
  restaurantId!: number;
}
