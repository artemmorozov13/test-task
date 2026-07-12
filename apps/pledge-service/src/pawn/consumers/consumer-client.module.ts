import { Module } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';
import { createConsumerClientConfig } from 'grpc-contracts';
import { ConsumerClientService } from './consumer-client.service';

@Module({
  imports: [ClientsModule.registerAsync([createConsumerClientConfig()])],
  providers: [ConsumerClientService],
  exports: [ConsumerClientService],
})
export class ConsumerClientModule {}
