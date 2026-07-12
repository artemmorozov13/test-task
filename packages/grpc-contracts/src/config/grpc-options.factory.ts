import { ConfigModule, ConfigService } from '@nestjs/config';
import {
  ClientsProviderAsyncOptions,
  MicroserviceOptions,
  Transport,
} from '@nestjs/microservices';
import { join } from 'path';
import { getProtoRootPath } from '../utils/getProtoRootPath';

const loader = {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
};

export function createClientConfig(
  name: string,
  envName: string,
  protobufPackage: string | string[],
  protoPaths: string[],
): ClientsProviderAsyncOptions {
  const protoRootPath = getProtoRootPath();

  return {
    name,
    imports: [ConfigModule],
    useFactory: (configService: ConfigService) => {
      const url = configService.get<string>(envName);
      if (!url) {
        throw new Error(`${envName} is not defined`);
      }

      return {
        transport: Transport.GRPC,
        options: {
          package: protobufPackage,
          protoPath: protoPaths.map((protoPath) => join(protoRootPath, protoPath)),
          url,
          loader,
        },
      };
    },
    inject: [ConfigService],
  };
}

export function createServiceOptions(
  url: string,
  protobufPackage: string | string[],
  protoPaths: string[],
): MicroserviceOptions {
  const protoRootPath = getProtoRootPath();

  return {
    transport: Transport.GRPC,
    options: {
      package: protobufPackage,
      protoPath: protoPaths.map((protoPath) => join(protoRootPath, protoPath)),
      url,
      loader,
    },
  };
}
