export const GRPC_CLIENTS = {
  PAWN: 'PAWN_SERVICE',
  CATALOG: 'CATALOG_SERVICE',
  CONSUMER: 'CONSUMER_SERVICE',
} as const;

export type GrpcClientName = typeof GRPC_CLIENTS[keyof typeof GRPC_CLIENTS];

export type ProtoPath = string | string[];
