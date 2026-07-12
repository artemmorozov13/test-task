import { createServiceOptions } from '../config/grpc-options.factory';
import { protobufPackage } from '../types/consumer-service/consumer-contract';

export const createConsumerServiceOptions = (url: string) =>
  createServiceOptions(url, protobufPackage, ['consumer-service/consumer-contract.proto']);
