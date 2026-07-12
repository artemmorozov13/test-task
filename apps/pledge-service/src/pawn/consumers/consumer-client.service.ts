import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { Metadata } from '@grpc/grpc-js';
import { ClientGrpc } from '@nestjs/microservices';
import { ConsumerContract, GRPC_CLIENTS } from 'grpc-contracts';
import { lastValueFrom } from 'rxjs';

@Injectable()
export class ConsumerClientService implements OnModuleInit {
  private consumerService: ConsumerContract.ConsumerServiceClient;

  constructor(@Inject(GRPC_CLIENTS.CONSUMER) private readonly client: ClientGrpc) {}

  onModuleInit() {
    this.consumerService = this.client.getService<ConsumerContract.ConsumerServiceClient>(
      ConsumerContract.CONSUMER_SERVICE_NAME,
    );
  }

  async getConsumer(id: string): Promise<ConsumerContract.Consumer> {
    const response = await lastValueFrom(
      this.consumerService.getConsumer({ id }, new Metadata()),
    );

    return response.consumer!;
  }
}
