import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose, Type } from 'class-transformer';

import { FoundationModel } from 'src/common/enum/foundation-model';
import { PromptTemplatesDto } from 'src/modules/agent/dto/prompt-templates.dto';
import { AgentType } from 'src/modules/agent/enum/agent-type.enum';

import { Workflow } from '../interfaces/workflow.interface';

@Exclude()
export class WorkflowResponse implements Workflow {
  @Expose()
  @ApiProperty({
    description: 'The UUID of the workflow.',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  id: string;

  @Expose()
  @ApiProperty({
    description: 'The display name of the workflow.',
    example: 'Financial Analysis Workflow',
  })
  name: string;

  @Expose()
  @ApiProperty({
    description: 'A description of the workflow.',
    example: 'Analyzes financial reports using a team of specialized agents.',
  })
  description?: string;

  @Expose()
  @ApiProperty({
    description: 'The type of the workflow agent.',
    enum: AgentType,
  })
  type: AgentType;

  @Expose()
  @ApiProperty({
    description: 'The foundation model used by the supervisor agent.',
    enum: FoundationModel,
  })
  foundationModel: FoundationModel;

  @Expose()
  @ApiProperty({
    description: 'The prompt instructions for the supervisor agent.',
    type: Object,
  })
  orchestrationInstructions: Record<string, string>;

  @Expose()
  @ApiProperty({
    description: 'An array of agent IDs associated as collaborators.',
    example: [
      '550e8400-e29b-41d4-a716-446655440001',
      '550e8400-e29b-41d4-a716-446655440002',
    ],
  })
  agentIds: string[];

  @Expose()
  @Type(() => PromptTemplatesDto)
  @ApiProperty({
    description: 'Optional custom prompt templates for the workflow agent.',
    type: () => PromptTemplatesDto,
  })
  promptTemplates?: PromptTemplatesDto;

  @Expose()
  @ApiProperty({
    description: 'The Bedrock-assigned agent ID for the workflow agent.',
  })
  agentId: string;

  @Expose()
  @ApiProperty({
    description: 'The Bedrock-assigned alias ID for the workflow agent.',
  })
  agentAliasId: string;

  @Expose()
  @ApiProperty({
    description: 'The Bedrock-assigned alias ARN for the workflow agent.',
  })
  aliasArn: string;

  @Expose()
  @ApiProperty({ description: 'The timestamp when the workflow was created.' })
  createdAt: Date;

  @Expose()
  @ApiProperty({
    description: 'The timestamp when the workflow was last updated.',
  })
  updatedAt: Date;
}
