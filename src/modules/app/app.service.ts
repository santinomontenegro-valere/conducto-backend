import { Injectable } from '@nestjs/common';

import { RootConfig } from 'src/common/config/env.validation';
import { Environment } from 'src/common/constants/environment.enum';
import { ConductoConflictException } from 'src/common/exceptions/custom.exception';
import { ExceptionName } from 'src/common/exceptions/custom.exception.enum';
import { ICustomExceptionInfo } from 'src/common/exceptions/exception-info.interface';
import { exceptionMetadata } from 'src/common/exceptions/metadata.exception';

import { IHealthCheckService } from '../../common/interfaces/health-check.interface';
import { HealthCheckResponse } from '../../common/responses/health-check.response';

@Injectable()
export class AppService implements IHealthCheckService {
  constructor(
    private readonly config: RootConfig,
  ) {}

  /**
   * Returns basic API data.
   */
  getHealthCheck(): HealthCheckResponse {
    return new HealthCheckResponse(
      this.config.PROJECT.NAME,
      this.config.PROJECT.DESCRIPTION,
      this.config.PROJECT.VERSION,
    );
  }

  /**
   * Exception metadata.
   * @returns Metadata for project-specific exceptions
   */
  getExceptionMetadata(): Record<ExceptionName, ICustomExceptionInfo> {
    if (this.config.APP.NODE.ENV !== Environment.Development) {
      throw new ConductoConflictException(
        'This endpoint is available only in development environment',
      );
    }

    return exceptionMetadata;
  }
}
