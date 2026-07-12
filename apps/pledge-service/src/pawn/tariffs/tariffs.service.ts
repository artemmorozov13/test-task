import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { PawnContract } from 'grpc-contracts';
import { Repository } from 'typeorm';
import { Tariff } from './entities/tariff.entity';
import { BusinessError, invalid } from 'src/utils/business-errors';
import { TariffMapper } from './mappers/tariff.mapper';

@Injectable()
export class TariffsService implements OnModuleInit {
  constructor(
    @InjectRepository(Tariff)
    private readonly tariffs: Repository<Tariff>,
  ) {}

  async onModuleInit(): Promise<void> {
    await this.seedTariffs();
  }

  async listTariffs(): Promise<PawnContract.TariffListResponse> {
    const tariffs = await this.tariffs.find({ order: { name: 'ASC' } });
    return { tariffs: tariffs.map(TariffMapper.toGrpc) };
  }

  validateTariff(tariff: Tariff): void {
    if (
      tariff.basePeriodDays <= 0 ||
      Number(tariff.baseInterestRate) < 0 ||
      Number(tariff.overdueDailyInterestRate) < 0 ||
      (tariff.overduePeriodDays !== null && tariff.overduePeriodDays <= 0)
    ) {
      throw invalid(BusinessError.INVALID_TARIFF);
    }
  }

  private async seedTariffs(): Promise<void> {
    if (await this.tariffs.count()) {
      return;
    }

    await this.tariffs.save([
      this.tariffs.create({
        name: 'Техника 5 дней 2,158%',
        basePeriodDays: 5,
        baseInterestRate: '2.158000',
        overduePeriodDays: null,
        overdueDailyInterestRate: '0.500000',
      }),
      this.tariffs.create({
        name: 'Стандарт 10 дней 2%',
        basePeriodDays: 10,
        baseInterestRate: '2.000000',
        overduePeriodDays: null,
        overdueDailyInterestRate: '0.300000',
      }),
    ]);
  }
}
