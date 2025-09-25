import { Type } from 'class-transformer';
import {
  ArrayNotEmpty,
  IsArray,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  ValidateNested,
} from 'class-validator';

import { CreateFunctionSchemaDto } from './create-function-schema.dto';

export class CreateActionGroupDto {
  @IsString({ message: 'Action group name must be a string.' })
  @IsNotEmpty({ message: 'Action group name is required.' })
  actionGroupName: string;

  @IsString({ message: 'Description must be a string.' })
  @IsOptional()
  description?: string;

  @IsArray({ message: 'toolIds must be an array of UUID strings.' })
  @ArrayNotEmpty({ message: 'toolIds cannot be empty.' })
  @IsUUID('all', { each: true, message: 'Each toolId must be a valid UUID.' })
  toolIds: string[];

  @IsObject({ message: 'Operation mapping must be an object.' })
  @IsOptional()
  operationMapping?: Record<string, string>;

  @ValidateNested()
  @Type(() => CreateFunctionSchemaDto)
  functionSchema: CreateFunctionSchemaDto;
}
