import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
} from 'class-validator';

import { EnumUtils } from 'src/common/utils/enum.utils';

import { ToolType } from '../enum/tool-type.enum';

export class CreateToolDto {
  @IsString({ message: 'Tool name must be a string.' })
  @IsNotEmpty({ message: 'Tool name is required.' })
  name: string;

  @IsEnum(ToolType, {
    message: `Type must be one of ${EnumUtils.enumToString(ToolType)}`,
  })
  type: ToolType;

  @IsOptional()
  @IsUrl({}, { message: 'openApiSpecUrl must be a valid URL.' })
  openApiSpecUrl?: string;

  @IsOptional()
  @IsString({ message: 'lambdaArn must be a string.' })
  lambdaArn?: string;
}
