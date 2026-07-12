import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import { Metadata } from '@grpc/grpc-js';
import { lastValueFrom } from 'rxjs';
import { CatalogContract, GRPC_CLIENTS } from 'grpc-contracts';

@Injectable()
export class CatalogClientService implements OnModuleInit {
  private catalogService: CatalogContract.CatalogServiceClient;

  constructor(@Inject(GRPC_CLIENTS.CATALOG) private readonly client: ClientGrpc) {}

  onModuleInit() {
    this.catalogService = this.client.getService<CatalogContract.CatalogServiceClient>(
      CatalogContract.CATALOG_SERVICE_NAME,
    );
  }

  async validateItemCharacteristics(
    categoryId: string,
    characteristicsJson: string,
  ): Promise<CatalogContract.ItemCategory> {
    const response = await lastValueFrom(
      this.catalogService.validateItemCharacteristics(
        {
          category_id: categoryId,
          characteristics_json: characteristicsJson,
        },
        new Metadata(),
      ),
    );

    return response.category!;
  }

  async getCatalogItem(id: string): Promise<CatalogContract.CatalogItem> {
    const response = await lastValueFrom(
      this.catalogService.getCatalogItem({ id }, new Metadata()),
    );

    return response.item!;
  }
}
