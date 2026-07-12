import { Module } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';
import { createConsumerClientConfig } from 'grpc-contracts';
import { ConsumersController } from './consumers.controller';

@Module({
  imports: [ClientsModule.registerAsync([createConsumerClientConfig()])],
  controllers: [ConsumersController],
})
export class ConsumersModule {}
