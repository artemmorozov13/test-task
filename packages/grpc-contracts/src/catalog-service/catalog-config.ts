import { GRPC_CLIENTS } from '../config/types';
import { createClientConfig } from '../config/grpc-options.factory';
import { protobufPackage } from '../types/catalog-service/catalog-contract';

export const createCatalogClientConfig = () =>
  createClientConfig(GRPC_CLIENTS.CATALOG, 'CATALOG_SERVICE_URL', protobufPackage, [
    'catalog-service/catalog-contract.proto',
  ]);
