import { GRPC_CLIENTS } from '../config/types';
import { createClientConfig } from '../config/grpc-options.factory';
import { protobufPackage } from '../types/consumer-service/consumer-contract';

export const createConsumerClientConfig = () =>
  createClientConfig(GRPC_CLIENTS.CONSUMER, 'CONSUMER_SERVICE_URL', protobufPackage, [
    'consumer-service/consumer-contract.proto',
  ]);
