/**
 * Custom exception classes for project-specific exceptions.
 * TODO Replace the "Conducto" with your project's name.
 */

import { ExceptionName } from './custom.exception.enum';
import { ICustomExceptionInfo } from './exception-info.interface';
import { getException } from './metadata.exception';

export abstract class ConductoException extends Error {
  public exceptionName: ExceptionName;
  public exceptionInfo: ICustomExceptionInfo;

  constructor(exceptionName: ExceptionName, message: string) {
    super();
    this.exceptionName = exceptionName;
    this.exceptionInfo = getException(exceptionName);
    this.exceptionInfo.detail = message;
  }

  public toString = (): string => {
    return `${this.exceptionName} exception:\n${this.exceptionInfo}`;
  };
}

export class ConductoNotFoundException extends ConductoException {
  constructor(message: string) {
    super(ExceptionName.NOT_FOUND, message);
  }
}

export class ConductoConflictException extends ConductoException {
  constructor(message: string) {
    super(ExceptionName.CONFLICT, message);
  }
}

export class ConductoForbiddenException extends ConductoException {
  constructor(message: string) {
    super(ExceptionName.FORBIDDEN, message);
  }
}

export class ConductoValidationException extends ConductoException {
  constructor(message: string) {
    super(ExceptionName.VALIDATION_FAILED, message);
  }
}

export class ConductoInternalException extends ConductoException {
  constructor(message: string) {
    super(ExceptionName.INTERNAL_EXCEPTION, message);
  }
}

export class ConductoExternalServiceException extends ConductoException {
  constructor(message: string) {
    super(ExceptionName.EXTERNAL_SERVICE_EXCEPTION, message);
  }
}

// TODO Add exception classes when needed.
