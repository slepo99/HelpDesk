
import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';


export class CreateCategoryRequest {

  @ApiProperty({
    description: 'Category name',
    example: 'Problems with PC',
    type: 'string',
  })
  @IsNotEmpty({ message: 'Category name is required' })
  @IsString({ message: 'Category name must be a string' })
  @MinLength(1)
  @MaxLength(256)
  name: string;
}
