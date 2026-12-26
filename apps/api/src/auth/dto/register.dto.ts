import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class RegisterRequest {
  @ApiProperty({
    description: 'User name',
    example: 'John doe',
    type: 'string'
  })
  @IsNotEmpty({ message: 'Name is required' })
  @IsString({ message: 'Name must be a string' })
  @MaxLength(50, { message: 'Name must be no longer than 50 symbols' })
  name: string;

  @ApiProperty({
    description: 'User email',
    example: 'JohnDoe@gmail.com',
    type: 'string'
  })
  @IsNotEmpty({ message: 'Email is required' })
  @IsString({ message: 'Email must be a string' })
  @IsEmail({}, { message: "Wrong email"})
  email: string;

  @ApiProperty({
    description: 'User password',
    example: '123456a',
    type: 'string'
  })
  @IsNotEmpty({ message: 'Password is required' })
  @IsString({ message: 'Password must be a string' })
  @MinLength(6)
  @MaxLength(128)
  password: string;
}
