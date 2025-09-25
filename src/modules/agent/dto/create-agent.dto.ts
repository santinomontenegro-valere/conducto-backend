import { Type } from 'class-transformer';
import {
  IsArray,
  IsEnum,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  ValidateNested,
} from 'class-validator';

import { FoundationModel } from 'src/common/enum/foundation-model';

import { AgentCapability } from '../enum/agent-capability.enum';
import { AgentType } from '../enum/agent-type.enum';
import { PromptTemplatesDto } from './prompt-templates.dto';

export class CreateAgentDto {
  @IsString({ message: 'Agent name must be a string.' })
  @IsNotEmpty({ message: 'Agent name is required.' })
  name: string;

  @IsString({ message: 'Description must be a string.' })
  @IsNotEmpty({ message: 'Description is required.' })
  description: string;

  @IsEnum(AgentType, {
    message: `Type must be one of: ${Object.values(AgentType).join(', ')}.`,
  })
  type: AgentType;

  @IsEnum(FoundationModel, {
    message: `Foundation model must be one of: ${Object.values(FoundationModel).join(', ')}.`,
  })
  foundationModel: FoundationModel;

  @IsObject({ message: 'Prompt instructions must be an object.' })
  promptInstructions: Record<string, string>;

  @IsOptional()
  @IsArray({ message: 'Capabilities must be an array.' })
  @IsEnum(AgentCapability, { each: true, message: 'Invalid capability value.' })
  capabilities: AgentCapability[];

  @IsOptional()
  @IsArray()
  @IsUUID('all', { each: true })
  actionGroupIds?: string[];

  @IsOptional()
  @IsObject({ message: 'Action group mapping must be an object.' })
  actionGroupMapping?: Record<string, string>;

  @IsOptional()
  @IsArray({
    message: 'Knowledge base references must be an array of strings.',
  })
  @IsString({
    each: true,
    message: 'Each knowledge base reference must be a string.',
  })
  knowledgeBaseReferences?: string[];

  @IsOptional()
  @ValidateNested()
  @Type(() => PromptTemplatesDto)
  promptTemplates?: PromptTemplatesDto;
}
