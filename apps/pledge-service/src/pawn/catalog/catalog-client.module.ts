import { Module } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';
import { createCatalogClientConfig } from 'grpc-contracts';
import { CatalogClientService } from './catalog-client.service';

@Module({
  imports: [ClientsModule.registerAsync([createCatalogClientConfig()])],
  providers: [CatalogClientService],
  exports: [CatalogClientService],
})
export class CatalogClientModule {}
