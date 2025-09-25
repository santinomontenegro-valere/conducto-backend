import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Exclude, Expose, Type } from 'class-transformer';

import { FoundationModel } from 'src/common/enum/foundation-model';
import { ActionGroupResponse } from 'src/modules/action_groups/responses/action-group.response';

import { AgentCapability } from '../enum/agent-capability.enum';
import { AgentType } from '../enum/agent-type.enum';
import { Agent } from '../interfaces/agent.interface';
import { PromptTemplatesResponse } from './prompt-templates.response';

@Exclude()
export class AgentResponse implements Agent {
  @Expose()
  @ApiProperty({ format: 'uuid' })
  id: string;

  @Expose()
  @ApiProperty()
  name: string;

  @Expose()
  @ApiProperty()
  description: string;

  @Expose()
  @ApiProperty({ enum: AgentType })
  type: AgentType;

  @Expose()
  @ApiProperty({ enum: FoundationModel })
  foundationModel: FoundationModel;

  @Expose()
  @ApiProperty({ type: Object })
  promptInstructions: Record<string, string>;

  @Expose()
  @ApiProperty({ type: [String], enum: AgentCapability })
  capabilities: AgentCapability[];

  @Expose()
  @Type(() => ActionGroupResponse)
  @ApiProperty({ type: () => [ActionGroupResponse] })
  actionGroups?: ActionGroupResponse[];

  @Expose()
  @ApiPropertyOptional({ type: Object })
  actionGroupMapping?: Record<string, string>;

  @Expose()
  @ApiPropertyOptional({ type: [String] })
  knowledgeBaseReferences?: string[];

  @Expose()
  @Type(() => PromptTemplatesResponse)
  @ApiPropertyOptional({ type: () => PromptTemplatesResponse })
  promptTemplates?: PromptTemplatesResponse;

  @Expose()
  @ApiPropertyOptional()
  agentId?: string;

  @Expose()
  @ApiPropertyOptional()
  aliasArn?: string;

  @Expose()
  @ApiPropertyOptional()
  agentAliasId?: string;

  @Expose()
  @ApiProperty({ type: String, format: 'date-time' })
  createdAt: Date;

  @Expose()
  @ApiProperty({ type: String, format: 'date-time' })
  updatedAt: Date;
}
