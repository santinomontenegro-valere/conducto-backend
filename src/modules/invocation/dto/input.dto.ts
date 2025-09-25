import {
  IsBoolean,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
} from 'class-validator';

export class AgentInvokeDto {
  @IsString({ message: 'Input must be a string.' })
  @IsNotEmpty({ message: 'Input cannot be empty.' })
  input: string;

  @IsBoolean()
  @IsOptional()
  enableTrace?: boolean = false;

  @IsOptional()
  @IsObject({ message: 'Context must be an object.' })
  context?: Record<string, any>;

  @IsOptional()
  @IsString({ message: 'SessionId must be a string.' })
  sessionId?: string;
}
