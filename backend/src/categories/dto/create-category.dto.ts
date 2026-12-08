import {
  IsEnum,
  IsHexColor,
  IsNotEmpty,
  IsString,
  MaxLength,
} from 'class-validator';
import { CategoryType } from '../category.entity';

export class CreateCategoryDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(40)
  name: string;

  @IsEnum(CategoryType)
  type: CategoryType;

  @IsHexColor()
  color: string;
}
