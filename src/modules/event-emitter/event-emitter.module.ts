import { Module } from '@nestjs/common';

import { EventEmitterToken } from './interfaces/event-emitter.interface';
import { EventEmitterService } from './providers/event-emitter.service';

@Module({
  providers: [
    EventEmitterService,
    {
      provide: EventEmitterToken,
      useClass: EventEmitterService,
    },
  ],
  exports: [EventEmitterToken],
})
export class TypedEventEmitterModule {}
