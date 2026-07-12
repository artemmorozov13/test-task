import { Module } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';
import { createCatalogClientConfig } from 'grpc-contracts';
import { CatalogController } from './catalog.controller';

@Module({
  imports: [ClientsModule.registerAsync([createCatalogClientConfig()])],
  controllers: [CatalogController],
})
export class CatalogModule {}
