import { Type } from 'class-transformer';
import { IsEmail, IsNumber, IsOptional, IsString } from 'class-validator';

import { IUser } from '../interfaces/user.interface';

export class CreateUserDto implements IUser {
  @IsEmail(undefined, { message: 'Email should be a valid email' })
  email: string;

  @IsString({ message: 'Name should be a string' })
  name: string;

  @IsOptional()
  @IsNumber(undefined, { message: 'Age should be a number' })
  @Type(() => Number)
  age?: number;
}
