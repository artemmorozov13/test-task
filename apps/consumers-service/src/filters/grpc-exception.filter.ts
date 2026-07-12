import { Catch, ArgumentsHost, ExceptionFilter, Logger } from '@nestjs/common';
import { Observable, throwError } from 'rxjs';
import { status } from '@grpc/grpc-js';

@Catch()
export class GrpcExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GrpcExceptionFilter.name);

  catch(exception: any, host: ArgumentsHost): Observable<any> {
    const ctx = host.switchToRpc();
    const data = ctx.getData();
    
    this.logger.error(`Error in gRPC call with data: ${JSON.stringify(data)}`);
    this.logger.error(`Exception: ${exception.message}`);
    
    let grpcStatus = status.UNKNOWN;
    let grpcMessage = 'Internal server error';
    
    if (exception.status === 401) {
      grpcStatus = status.UNAUTHENTICATED;
      grpcMessage = exception.message || 'Unauthenticated';
    } else if (exception.status === 403) {
      grpcStatus = status.PERMISSION_DENIED;
      grpcMessage = exception.message || 'Permission denied';
    } else if (exception.status === 404 || exception.message?.includes('not found')) {
      grpcStatus = status.NOT_FOUND;
      grpcMessage = exception.message || 'Resource not found';
    } else if (exception.status === 400) {
      grpcStatus = status.INVALID_ARGUMENT;
      grpcMessage = exception.message || 'Invalid argument';
    } else if (exception.status === 409) {
      grpcStatus = status.ALREADY_EXISTS;
      grpcMessage = exception.message || 'Resource already exists';
    }

    return throwError(() => ({
      code: grpcStatus,
      message: grpcMessage,
    }));
  }
}
