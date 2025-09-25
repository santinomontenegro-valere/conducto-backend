import { ApiProperty } from '@nestjs/swagger';

import { PaginationModel } from 'src/common/pagination/paginaton.model';

import { WorkflowResponse } from './workflow.response';

export class PaginatedWorkflowResponse extends PaginationModel<WorkflowResponse> {
  @ApiProperty({ type: [WorkflowResponse] })
  items: WorkflowResponse[];
}
