import { MicroserviceOptions } from '@nestjs/microservices';

export const createGrpcServiceOptions = (
  service: 'pawn' | 'catalog' | 'consumer',
  url: string,
): MicroserviceOptions => {
  switch (service) {
    case 'pawn':
      return require('../pawn-service/pawn-service-options').createPawnServiceOptions(url);
    case 'catalog':
      return require('../catalog-service/catalog-service-options').createCatalogServiceOptions(url);
    case 'consumer':
      return require('../consumer-service/consumer-service-options').createConsumerServiceOptions(url);
    default:
      throw new Error(`Unknown service: ${service}`);
  }
};

export { createPawnClientConfig } from '../pawn-service/pawn-config';
export { createCatalogClientConfig } from '../catalog-service/catalog-config';
export { createConsumerClientConfig } from '../consumer-service/consumer-config';

export { createPawnServiceOptions } from '../pawn-service/pawn-service-options';
export { createCatalogServiceOptions } from '../catalog-service/catalog-service-options';
export { createConsumerServiceOptions } from '../consumer-service/consumer-service-options';

export { getProtoRootPath } from '../utils/getProtoRootPath';
export { GRPC_CLIENTS } from './types';
