import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { status } from '@grpc/grpc-js';

const grpcToHttpStatus: Partial<Record<status, HttpStatus>> = {
  [status.INVALID_ARGUMENT]: HttpStatus.BAD_REQUEST,
  [status.NOT_FOUND]: HttpStatus.NOT_FOUND,
  [status.ALREADY_EXISTS]: HttpStatus.CONFLICT,
  [status.PERMISSION_DENIED]: HttpStatus.FORBIDDEN,
  [status.UNAUTHENTICATED]: HttpStatus.UNAUTHORIZED,
  [status.FAILED_PRECONDITION]: HttpStatus.BAD_REQUEST,
  [status.UNAVAILABLE]: HttpStatus.SERVICE_UNAVAILABLE,
  [status.DEADLINE_EXCEEDED]: HttpStatus.GATEWAY_TIMEOUT,
};

const httpStatusText: Partial<Record<HttpStatus, string>> = {
  [HttpStatus.BAD_REQUEST]: 'Bad Request',
  [HttpStatus.NOT_FOUND]: 'Not Found',
  [HttpStatus.CONFLICT]: 'Conflict',
  [HttpStatus.FORBIDDEN]: 'Forbidden',
  [HttpStatus.UNAUTHORIZED]: 'Unauthorized',
  [HttpStatus.SERVICE_UNAVAILABLE]: 'Service Unavailable',
  [HttpStatus.GATEWAY_TIMEOUT]: 'Gateway Timeout',
  [HttpStatus.INTERNAL_SERVER_ERROR]: 'Internal Server Error',
};

@Catch()
export class GrpcHttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GrpcHttpExceptionFilter.name);

  catch(exception: any, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const response = http.getResponse();

    if (exception instanceof HttpException) {
      const statusCode = exception.getStatus();
      const errorResponse = exception.getResponse();
      response.status(statusCode).json(
        typeof errorResponse === 'string'
          ? {
              statusCode,
              message: errorResponse,
              error: httpStatusText[statusCode],
            }
          : errorResponse,
      );
      return;
    }

    const grpcCode = typeof exception?.code === 'number' ? exception.code : undefined;
    const httpStatus = grpcCode !== undefined ? grpcToHttpStatus[grpcCode] : undefined;

    if (httpStatus) {
      response.status(httpStatus).json({
        statusCode: httpStatus,
        message: this.getGrpcMessage(exception),
        error: httpStatusText[httpStatus],
      });
      return;
    }

    this.logger.error(exception?.message || 'Unhandled exception', exception?.stack);
    response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      message: 'Internal server error',
      error: httpStatusText[HttpStatus.INTERNAL_SERVER_ERROR],
    });
  }

  private getGrpcMessage(exception: any): string {
    if (typeof exception?.details === 'string' && exception.details.length > 0) {
      return exception.details;
    }

    if (typeof exception?.message !== 'string' || exception.message.length === 0) {
      return 'gRPC request failed';
    }

    return exception.message.replace(/^\d+\s+[A-Z_]+:\s*/, '');
  }
}
