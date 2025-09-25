import { ApiProperty } from '@nestjs/swagger';

import { PaginationModel } from 'src/common/pagination/paginaton.model';

import { AgentResponse } from './agent.response';

export class PaginatedAgentResponse extends PaginationModel<AgentResponse> {
  @ApiProperty({ type: [AgentResponse] })
  items: AgentResponse[];
}
