import { createServiceOptions } from '../config/grpc-options.factory';
import { protobufPackage } from '../types/catalog-service/catalog-contract';

export const createCatalogServiceOptions = (url: string) =>
  createServiceOptions(url, protobufPackage, ['catalog-service/catalog-contract.proto']);
