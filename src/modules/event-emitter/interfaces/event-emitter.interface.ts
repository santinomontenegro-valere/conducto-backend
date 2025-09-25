export const EventEmitterToken = Symbol('EventEmitterToken');

export interface IEventEmitter {
  emit<T>(event: string | symbol, payload: T): void;
  on<T>(event: string | symbol, listener: (payload: T) => void): void;
}
