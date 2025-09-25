import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Exclude, Expose } from 'class-transformer';

import { ToolType } from '../enum/tool-type.enum';
import { Tool } from '../interfaces/tool.interface';

@Exclude()
export class ToolResponse implements Tool {
  @Expose()
  @ApiProperty({ format: 'uuid' })
  id: string;

  @Expose()
  @ApiProperty({ type: String })
  name: string;

  @Expose()
  @ApiProperty({ enum: ToolType })
  type: ToolType;

  @Expose()
  @ApiPropertyOptional({ type: String, format: 'uri' })
  openApiSpecUrl?: string;

  @Expose()
  @ApiPropertyOptional()
  lambdaArn?: string;

  @Expose()
  @ApiProperty({ type: String, format: 'date-time' })
  createdAt: Date;
}
