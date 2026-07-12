import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { join } from 'path';
import { getProtoRootPath } from '../utils/getProtoRootPath';

const loader = {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
};

export const createPawnServiceOptions = (url: string): MicroserviceOptions => ({
  transport: Transport.GRPC,
  options: {
    package: 'pawn',
    protoPath: join(getProtoRootPath(), 'pawn-service', 'pawn-contract.proto'),
    url,
    loader,
  },
});
