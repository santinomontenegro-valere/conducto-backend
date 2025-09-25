import {
  BedrockAgentClient,
  BedrockAgentClientConfig,
} from '@aws-sdk/client-bedrock-agent';
import {
  BedrockAgentRuntimeClient,
  BedrockAgentRuntimeClientConfig,
} from '@aws-sdk/client-bedrock-agent-runtime';
import { Module } from '@nestjs/common';

import { RootConfig } from 'src/common/config/env.validation';

import {
  BedrockAgentClientToken,
  BedrockAgentRuntimeClientToken,
} from './bedrock-agent-client';

@Module({
  providers: [
    {
      provide: BedrockAgentRuntimeClientToken,
      inject: [RootConfig],
      useFactory: (config: RootConfig): BedrockAgentRuntimeClient => {
        const runtimeConfig: BedrockAgentRuntimeClientConfig = {
          region: config.AWS.REGION,
          credentials: {
            accessKeyId: config.AWS.ACCESSKEYID,
            secretAccessKey: config.AWS.SECRETACCESSKEY,
          },
        };
        return new BedrockAgentRuntimeClient(runtimeConfig);
      },
    },
    {
      provide: BedrockAgentClientToken,
      inject: [RootConfig],
      useFactory: (config: RootConfig): BedrockAgentClient => {
        const agentConfig: BedrockAgentClientConfig = {
          region: config.AWS.REGION,
          credentials: {
            accessKeyId: config.AWS.ACCESSKEYID,
            secretAccessKey: config.AWS.SECRETACCESSKEY,
          },
        };
        return new BedrockAgentClient(agentConfig);
      },
    },
  ],
  exports: [BedrockAgentRuntimeClientToken, BedrockAgentClientToken],
})
export class BedrockModule {}
