import { ApiProperty } from '@nestjs/swagger';

import { PaginationModel } from 'src/common/pagination/paginaton.model';

import { ActionGroupResponse } from './action-group.response';

export class PaginatedActionGroupResponse extends PaginationModel<ActionGroupResponse> {
  @ApiProperty({ type: [ActionGroupResponse] })
  items: ActionGroupResponse[];
}
