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
import { PromptTemplatesDto } from 'src/modules/agent/dto/prompt-templates.dto';

export class CreateWorkflowDto {
  @IsString({ message: 'Workflow name must be a string.' })
  @IsNotEmpty({ message: 'Workflow name is required.' })
  name: string;

  @IsOptional()
  @IsString({ message: 'Description must be a string.' })
  description?: string;

  @IsEnum(FoundationModel, {
    message: 'Foundation model must be a supported model.',
  })
  foundationModel: FoundationModel;

  @IsObject({ message: 'Orchestration instructions must be an object.' })
  @IsNotEmpty({ message: 'Orchestration instructions are required.' })
  orchestrationInstructions: Record<string, string>;

  @IsArray({ message: 'Agent IDs must be an array.' })
  @IsUUID('all', { each: true, message: 'Each agent ID must be a valid UUID.' })
  @IsNotEmpty({ message: 'At least one agent ID is required.' })
  agentIds: string[];

  @IsOptional()
  @ValidateNested()
  @Type(() => PromptTemplatesDto)
  promptTemplates?: PromptTemplatesDto;
}
