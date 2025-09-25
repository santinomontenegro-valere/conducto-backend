import { ApiPropertyOptional } from '@nestjs/swagger';

export class PromptTemplatesResponse {
  @ApiPropertyOptional({ description: 'Preprocessing prompt template' })
  preprocessing?: string;

  @ApiPropertyOptional({ description: 'Orchestration prompt template' })
  orchestration?: string;

  @ApiPropertyOptional({
    description: 'Knowledge augmentation prompt template',
  })
  knowledgeAugmentation?: string;

  @ApiPropertyOptional({ description: 'Postprocessing prompt template' })
  postprocessing?: string;
}
