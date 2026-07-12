import { Module } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';
import { createPawnClientConfig } from 'grpc-contracts';
import { PawnController } from './pawn.controller';

@Module({
  imports: [ClientsModule.registerAsync([createPawnClientConfig()])],
  controllers: [PawnController],
})
export class PawnModule {}
