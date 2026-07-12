import { ConfigModule, ConfigService } from '@nestjs/config';
import { ClientsProviderAsyncOptions, Transport } from '@nestjs/microservices';
import { join } from 'path';
import { GRPC_CLIENTS } from '../config/types';
import { getProtoRootPath } from '../utils/getProtoRootPath';

export const createPawnClientConfig = (): ClientsProviderAsyncOptions => {
  const protoRootPath = getProtoRootPath();

  return {
    name: GRPC_CLIENTS.PAWN,
    imports: [ConfigModule],
    useFactory: (configService: ConfigService) => {
      const url = configService.get<string>('PAWN_SERVICE_URL');

      if (!url) {
        throw new Error('PAWN_SERVICE_URL is not defined');
      }

      return {
        transport: Transport.GRPC,
        options: {
          package: 'pawn',
          protoPath: join(protoRootPath, 'pawn-service', 'pawn-contract.proto'),
          url,
          loader: {
            keepCase: true,
            longs: String,
            enums: String,
            defaults: true,
            oneofs: true,
          },
        },
      };
    },
    inject: [ConfigService],
  };
};
