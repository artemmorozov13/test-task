import { Body, Controller, Get, Inject, OnModuleInit, Param, Post, Put, Query } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiQuery, ApiTags } from '@nestjs/swagger';
import { Metadata } from '@grpc/grpc-js';
import { ClientGrpc } from '@nestjs/microservices';
import { ConsumerContract, GRPC_CLIENTS } from 'grpc-contracts';
import { lastValueFrom } from 'rxjs';
import { CreateConsumerDto, UpdateConsumerDto } from './dto/consumer.dto';

@ApiTags('Consumers')
@Controller('consumers')
export class ConsumersController implements OnModuleInit {
  private consumerService: ConsumerContract.ConsumerServiceClient;

  constructor(@Inject(GRPC_CLIENTS.CONSUMER) private readonly client: ClientGrpc) {}

  onModuleInit() {
    this.consumerService = this.client.getService<ConsumerContract.ConsumerServiceClient>(
      ConsumerContract.CONSUMER_SERVICE_NAME,
    );
  }

  @Post()
  @ApiOperation({ summary: 'Create consumer' })
  createConsumer(@Body() dto: CreateConsumerDto) {
    return lastValueFrom(
      this.consumerService.createConsumer(
        {
          full_name: dto.fullName,
          phone: dto.phone,
          passport_number: dto.passportNumber,
        },
        new Metadata(),
      ),
    );
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update consumer' })
  @ApiParam({ name: 'id', format: 'uuid' })
  updateConsumer(@Param('id') id: string, @Body() dto: UpdateConsumerDto) {
    return lastValueFrom(
      this.consumerService.updateConsumer(
        {
          id,
          full_name: dto.fullName,
          phone: dto.phone,
          passport_number: dto.passportNumber,
        },
        new Metadata(),
      ),
    );
  }

  @Get('search')
  @ApiOperation({ summary: 'Search consumers by name, phone or passport' })
  @ApiQuery({ name: 'query', type: String })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  searchConsumers(@Query('query') query: string, @Query('limit') limit?: number) {
    return lastValueFrom(
      this.consumerService.searchConsumers({ query, limit: Number(limit) || 20 }, new Metadata()),
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get consumer by id' })
  @ApiParam({ name: 'id', format: 'uuid' })
  getConsumer(@Param('id') id: string) {
    return lastValueFrom(this.consumerService.getConsumer({ id }, new Metadata()));
  }
}
