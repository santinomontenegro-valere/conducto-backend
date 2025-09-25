import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Exclude, Expose, Type } from 'class-transformer';

import { ToolResponse } from 'src/modules/tools/responses/tool.response';

import { ActionGroup } from '../interfaces/action-group.interface';
import { FunctionSchema } from '../interfaces/function-schema.interface';

@Exclude()
export class ActionGroupResponse implements ActionGroup {
  @Expose()
  @ApiProperty({ format: 'uuid' })
  id: string;

  @Expose()
  @ApiProperty()
  actionGroupName: string;

  @Expose()
  @ApiPropertyOptional()
  description?: string;

  @Expose()
  @ApiPropertyOptional()
  functionSchema?: FunctionSchema;

  @Expose()
  @Type(() => ToolResponse)
  @ApiProperty({ type: () => [ToolResponse] })
  tools: ToolResponse[];

  @Expose()
  @ApiProperty({ type: String, format: 'date-time' })
  createdAt: Date;

  @Expose()
  @ApiProperty({ type: String, format: 'date-time' })
  updatedAt: Date;
}
