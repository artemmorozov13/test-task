import { status } from '@grpc/grpc-js';
import { NotFoundException } from '@nestjs/common';
import { PledgesService } from './pledges.service';
import { Tariff } from '../tariffs/entities/tariff.entity';

describe('PledgesService', () => {
  function createService(catalogClient: Record<string, jest.Mock>) {
    const manager = {
      findOne: jest.fn().mockResolvedValue({
        id: 'tariff-id',
        basePeriodDays: 5,
        baseInterestRate: '2.000000',
        overdueDailyInterestRate: '0.500000',
        overduePeriodDays: null,
      } as Tariff),
      create: jest.fn((_, entity) => entity),
      save: jest.fn(async (_, entity) => ({ id: 'pledge-id', ...entity })),
    };
    const dataSource = {
      transaction: jest.fn((callback) => callback(manager)),
    };
    const consumerClient = {
      getConsumer: jest.fn().mockResolvedValue({
        id: 'client-id',
        full_name: 'Иванов Иван',
        phone: '+7 999 000-00-00',
        passport_number: '4012 123456',
      }),
    };
    const tariffsService = {
      validateTariff: jest.fn(),
    };

    return new PledgesService(
      dataSource as any,
      {} as any,
      catalogClient as any,
      consumerClient as any,
      tariffsService as any,
    );
  }

  it('preserves catalog item weak link while storing pledge item snapshot', async () => {
    const service = createService({
      getCatalogItem: jest.fn().mockResolvedValue({
        id: 'catalog-item-id',
        subcategory_id: 'category-id',
      }),
      validateItemCharacteristics: jest.fn().mockResolvedValue({
        id: 'category-id',
        code: 'smartphone',
        name: 'Смартфон',
      }),
    });

    const response = await service.createPledge({
      tariff_id: 'tariff-id',
      client_id: 'client-id',
      created_date: '2026-07-10',
      items: [
        {
          catalog_item_id: 'catalog-item-id',
          category_id: 'category-id',
          name: 'iPhone 14 Pro',
          characteristics_json: JSON.stringify({
            model: 'iPhone 14 Pro',
            memoryGb: 256,
            screenCondition: 'perfect',
          }),
          appraised_amount: '30000.00',
        },
      ],
    });

    expect(response.pledge?.items[0]?.catalog_item_id).toBe('catalog-item-id');
    expect(response.pledge?.items[0]?.category_code).toBe('smartphone');
  });

  it('returns ITEM_CATEGORY_NOT_FOUND when catalog rejects category lookup', async () => {
    const service = createService({
      getCatalogItem: jest.fn(),
      validateItemCharacteristics: jest.fn().mockRejectedValue({
        code: status.NOT_FOUND,
        details: 'ITEM_CATEGORY_NOT_FOUND',
      }),
    });

    await expect(
      service.createPledge({
        tariff_id: 'tariff-id',
        client_id: 'client-id',
        created_date: '2026-07-10',
        items: [
          {
            category_id: 'missing-category-id',
            name: 'Unknown',
            characteristics_json: '{}',
            appraised_amount: '1000.00',
          },
        ],
      }),
    ).rejects.toThrow(NotFoundException);
  });
});
