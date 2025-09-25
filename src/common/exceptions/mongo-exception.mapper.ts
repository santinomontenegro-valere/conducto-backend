/* eslint-disable @typescript-eslint/no-explicit-any */

import {
  ConductoConflictException,
  ConductoException,
  ConductoInternalException,
} from './custom.exception';

// Error map based on error code
export const MONGO_ERROR_MAP = new Map<
  string | number,
  () => ConductoException
>([
  [
    11000,
    (): ConductoException =>
      new ConductoConflictException('This record already exists.'),
  ],
  [
    112,
    (): ConductoException =>
      new ConductoConflictException(
        'Could not process the request, please try again.',
      ),
  ],
  [
    211,
    (): ConductoException =>
      new ConductoInternalException(
        'Something went wrong, please try again later.',
      ),
  ],
  [
    11600,
    (): ConductoException =>
      new ConductoInternalException(
        'Something went wrong, please try again later.',
      ),
  ],
]);
