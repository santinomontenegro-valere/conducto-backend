import { ApiProperty } from '@nestjs/swagger';

import { PaginationModel } from 'src/common/pagination/paginaton.model';

import { ToolResponse } from './tool.response';

export class PaginatedToolResponse extends PaginationModel<ToolResponse> {
  @ApiProperty({ type: [ToolResponse] })
  items: ToolResponse[];
}
