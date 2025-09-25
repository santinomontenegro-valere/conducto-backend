import { Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';

import { IEventEmitter } from '../interfaces/event-emitter.interface';

@Injectable()
export class EventEmitterService implements IEventEmitter {
  constructor(private emitter: EventEmitter2) {}

  emit<T>(event: string | symbol, payload: T): void {
    this.emitter.emit(event, payload);
  }

  on<T>(event: string | symbol, listener: (payload: T) => void): void {
    this.emitter.on(event, listener);
  }
}
