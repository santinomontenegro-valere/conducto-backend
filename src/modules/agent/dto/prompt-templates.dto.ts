import { IsOptional, IsString } from 'class-validator';

import { PromptTemplates } from '../interfaces/prompt-templates.interface';

export class PromptTemplatesDto implements PromptTemplates {
  @IsOptional()
  @IsString({ message: 'Preprocessing template must be a string' })
  preprocessing?: string;

  @IsOptional()
  @IsString({ message: 'Orchestration template must be a string' })
  orchestration?: string;

  @IsOptional()
  @IsString({ message: 'Knowledge augmentation template must be a string' })
  knowledgeAugmentation?: string;

  @IsOptional()
  @IsString({ message: 'Postprocessing template must be a string' })
  postprocessing?: string;
}
