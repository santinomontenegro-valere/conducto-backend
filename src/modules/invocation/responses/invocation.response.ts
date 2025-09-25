import { ApiProperty } from '@nestjs/swagger';

//TODO: check if payload can be typed stronger than this
export class AgentInvocationResponse {
  @ApiProperty({ description: 'Success message' })
  message: string;

  @ApiProperty({
    description: 'Raw payload sent to Bedrock or response received',
    type: 'object',
  })
  payload: object;
}
