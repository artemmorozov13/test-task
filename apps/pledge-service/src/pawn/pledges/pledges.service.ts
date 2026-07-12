import { Injectable } from '@nestjs/common';
import { status } from '@grpc/grpc-js';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { PawnContract } from 'grpc-contracts';
import { DataSource, Repository } from 'typeorm';
import { PledgeItem } from './entities/pledge-item.entity';
import { Pledge, PledgeStatus } from './entities/pledge.entity';
import { Tariff } from '../tariffs/entities/tariff.entity';
import { BusinessError, invalid, notFound } from 'src/utils/business-errors';
import { addCalendarDays, DateProvider, resolveDate, SystemDateProvider } from 'src/utils/date.util';
import { addMoney, isPositiveMoney } from 'src/utils/money.util';
import { CatalogClientService } from '../catalog/catalog-client.service';
import { ConsumerClientService } from '../consumers/consumer-client.service';
import { TariffsService } from '../tariffs/tariffs.service';
import { PledgeMapper } from './mappers/pledge.mapper';

interface CatalogItemSnapshot {
  catalogItemId: string | null;
  categoryId: string;
  categoryCode: string;
  categoryName: string;
  characteristics: Record<string, unknown>;
}

@Injectable()
export class PledgesService {
  private readonly dateProvider: DateProvider = new SystemDateProvider();

  constructor(
    @InjectDataSource() private readonly dataSource: DataSource,
    @InjectRepository(Pledge) private readonly pledges: Repository<Pledge>,
    private readonly catalogClientService: CatalogClientService,
    private readonly consumerClientService: ConsumerClientService,
    private readonly tariffsService: TariffsService,
  ) {}

  async createPledge(request: PawnContract.CreatePledgeRequest): Promise<PawnContract.PledgeResponse> {
    if (!request.items.length) {
      throw invalid(BusinessError.PLEDGE_MUST_HAVE_ITEMS);
    }

    const createdDate = this.safeResolveDate(request.created_date);
    const consumer = await this.getConsumerSnapshot(request.client_id);

    return this.dataSource.transaction(async (manager) => {
      const tariff = await manager.findOne(Tariff, { where: { id: request.tariff_id } });
      if (!tariff) {
        throw notFound(BusinessError.TARIFF_NOT_FOUND);
      }
      this.tariffsService.validateTariff(tariff);

      const items: PledgeItem[] = [];
      for (const itemRequest of request.items) {
        if (!isPositiveMoney(itemRequest.appraised_amount)) {
          throw invalid(BusinessError.INVALID_APPRAISED_AMOUNT);
        }

        const snapshot = await this.resolveCatalogSnapshot(itemRequest);
        items.push(
          manager.create(PledgeItem, {
            catalogItemId: snapshot.catalogItemId,
            categoryId: snapshot.categoryId,
            categoryCode: snapshot.categoryCode,
            categoryName: snapshot.categoryName,
            name: itemRequest.name.trim(),
            characteristics: snapshot.characteristics,
            appraisedAmount: itemRequest.appraised_amount,
          }),
        );
      }

      const pledge = manager.create(Pledge, {
        consumerId: consumer.id,
        consumerFullName: consumer.full_name,
        consumerPhone: consumer.phone,
        consumerPassportNumber: consumer.passport_number ?? null,
        tariff,
        tariffId: tariff.id,
        createdDate,
        basePeriodEndDate: addCalendarDays(createdDate, tariff.basePeriodDays),
        principalAmount: addMoney(request.items.map((item) => item.appraised_amount)),
        status: PledgeStatus.ACTIVE,
        items,
      });
      const saved = await manager.save(Pledge, pledge);

      return { pledge: PledgeMapper.toGrpc(saved) };
    });
  }

  async listActiveClientPledges(
    request: PawnContract.ListActiveClientPledgesRequest,
  ): Promise<PawnContract.PledgeListResponse> {
    await this.getConsumerSnapshot(request.client_id);

    const pledges = await this.pledges.find({
      where: { consumerId: request.client_id, status: PledgeStatus.ACTIVE },
      relations: { items: true },
      order: { createdAt: 'DESC' },
    });

    return { pledges: pledges.map(PledgeMapper.toGrpc) };
  }

  async listPledges(request: PawnContract.ListPledgesRequest): Promise<PawnContract.PledgeListResponse> {
    const pledges = await this.pledges.find({
      relations: { items: true, redemption: true },
      order: { createdAt: 'DESC' },
    });

    return { pledges: pledges.map(PledgeMapper.toGrpc) };
  }

  private async getConsumerSnapshot(id: string) {
    try {
      return await this.consumerClientService.getConsumer(id);
    } catch {
      throw notFound(BusinessError.CLIENT_NOT_FOUND);
    }
  }

  private safeResolveDate(value?: string): string {
    try {
      return resolveDate(value, this.dateProvider);
    } catch {
      throw invalid(BusinessError.INVALID_DATE);
    }
  }

  private async resolveCatalogSnapshot(
    itemRequest: PawnContract.CreatePledgeItemRequest,
  ): Promise<CatalogItemSnapshot> {
    try {
      let catalogItemId: string | null = null;
      if (itemRequest.catalog_item_id) {
        const item = await this.catalogClientService.getCatalogItem(itemRequest.catalog_item_id);
        const itemCategoryId = item.subcategory_id ?? item.category_id;

        if (itemCategoryId !== itemRequest.category_id) {
          throw invalid(BusinessError.INVALID_ITEM_CHARACTERISTICS);
        }

        catalogItemId = item.id;
      }

      const category = await this.catalogClientService.validateItemCharacteristics(
        itemRequest.category_id,
        itemRequest.characteristics_json,
      );

      return {
        catalogItemId,
        categoryId: category.id,
        categoryCode: category.code,
        categoryName: category.name,
        characteristics: JSON.parse(itemRequest.characteristics_json),
      };
    } catch (error: any) {
      if (this.isGrpcNotFound(error)) {
        if (itemRequest.catalog_item_id && this.errorText(error).includes('CATALOG_ITEM_NOT_FOUND')) {
          throw notFound(BusinessError.CATALOG_ITEM_NOT_FOUND);
        }

        throw notFound(BusinessError.ITEM_CATEGORY_NOT_FOUND);
      }

      if (error?.status === 400 || error?.code === status.INVALID_ARGUMENT) {
        throw invalid(BusinessError.INVALID_ITEM_CHARACTERISTICS);
      }

      throw error;
    }
  }

  private isGrpcNotFound(error: any): boolean {
    return error?.status === 404 || error?.code === status.NOT_FOUND;
  }

  private errorText(error: any): string {
    return String(error?.details ?? error?.message ?? '');
  }
}
