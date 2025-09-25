import { PartialType } from '@nestjs/swagger';

import { CreateActionGroupDto } from './create-action-group.dto';

export class UpdateActionGroupDto extends PartialType(CreateActionGroupDto) {}
