import { IsNotEmpty, IsObject, IsString } from "class-validator";

class ParameterSchema {
  @IsString({ message: 'Type must be a string.' })
  @IsNotEmpty({ message: 'Type is required.' })
  type: string;

  @IsString({ message: 'Description must be a string.' })
  @IsNotEmpty({ message: 'Description is required.' })
  description: string;
}

export class CreateFunctionSchemaDto {
  @IsString({ message: 'Function name must be a string.' })
  @IsNotEmpty({ message: 'Function name is required.' })
  name: string;

  @IsString({ message: 'Function description must be a string.' })
  @IsNotEmpty({ message: 'Function description is required.' })
  description: string;

  @IsObject({ message: 'Parameters must be a valid object.' })
  @IsNotEmpty({ message: 'Parameters are required.' })
  parameters: Record<string, ParameterSchema>;
}