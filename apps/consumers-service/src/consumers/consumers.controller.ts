import { Controller } from '@nestjs/common';
import { Metadata } from '@grpc/grpc-js';
import { ConsumerContract } from 'grpc-contracts';
import { ConsumersService } from './consumers.service';

@Controller()
@ConsumerContract.ConsumerServiceControllerMethods()
export class ConsumersController implements ConsumerContract.ConsumerServiceController {
  constructor(private readonly consumersService: ConsumersService) {}

  createConsumer(request: ConsumerContract.CreateConsumerRequest, metadata?: Metadata) {
    return this.consumersService.createConsumer(request);
  }

  updateConsumer(request: ConsumerContract.UpdateConsumerRequest, metadata?: Metadata) {
    return this.consumersService.updateConsumer(request);
  }

  getConsumer(request: ConsumerContract.GetConsumerRequest, metadata?: Metadata) {
    return this.consumersService.getConsumer(request);
  }

  searchConsumers(request: ConsumerContract.SearchConsumersRequest, metadata?: Metadata) {
    return this.consumersService.searchConsumers(request);
  }
}
