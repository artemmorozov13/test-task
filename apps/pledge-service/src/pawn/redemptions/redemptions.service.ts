import { Injectable } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { PawnContract } from 'grpc-contracts';
import { DataSource, Repository } from 'typeorm';
import { Pledge, PledgeStatus } from '../pledges/entities/pledge.entity';
import { Redemption } from './entities/redemption.entity';
import { Tariff } from '../tariffs/entities/tariff.entity';
import { BusinessError, conflict, invalid, notFound } from 'src/utils/business-errors';
import { DateProvider, resolveDate, SystemDateProvider } from 'src/utils/date.util';
import { calculateRedemption } from 'src/utils/redemption-calculator';
import { RedemptionMapper } from './mappers/redemption.mapper';

@Injectable()
export class RedemptionsService {
  private readonly dateProvider: DateProvider = new SystemDateProvider();

  constructor(
    @InjectDataSource() private readonly dataSource: DataSource,
    @InjectRepository(Pledge) private readonly pledges: Repository<Pledge>,
  ) {}

  async previewRedemption(
    request: PawnContract.PreviewRedemptionRequest,
  ): Promise<PawnContract.RedemptionCalculationResponse> {
    const pledge = await this.pledges.findOne({
      where: { id: request.pledge_id },
      relations: { tariff: true },
    });

    if (!pledge) {
      throw notFound(BusinessError.PLEDGE_NOT_FOUND);
    }

    if (pledge.status === PledgeStatus.REDEEMED) {
      throw conflict(BusinessError.PLEDGE_ALREADY_REDEEMED);
    }

    return this.calculateForPledge(pledge, this.safeResolveDate(request.redemption_date));
  }

  async redeemPledge(request: PawnContract.RedeemPledgeRequest): Promise<PawnContract.RedemptionResponse> {
    const redemptionDate = this.safeResolveDate(request.redemption_date);

    return this.dataSource.transaction(async (manager) => {
      const pledge = await manager.findOne(Pledge, {
        where: { id: request.pledge_id },
        lock: { mode: 'pessimistic_write' },
      });

      if (!pledge) {
        throw notFound(BusinessError.PLEDGE_NOT_FOUND);
      }

      if (pledge.status === PledgeStatus.REDEEMED) {
        throw conflict(BusinessError.PLEDGE_ALREADY_REDEEMED);
      }

      if (pledge.status !== PledgeStatus.ACTIVE) {
        throw invalid(BusinessError.INVALID_PLEDGE_STATUS);
      }

      const tariff = await manager.findOne(Tariff, { where: { id: pledge.tariffId } });
      if (!tariff) {
        throw notFound(BusinessError.TARIFF_NOT_FOUND);
      }

      pledge.tariff = tariff;

      const calculation = this.calculateForPledge(pledge, redemptionDate);
      const redemption = manager.create(Redemption, {
        pledgeId: pledge.id,
        redemptionDate,
        principalAmount: calculation.principal_amount,
        baseInterestAmount: calculation.base_interest_amount,
        overdueInterestAmount: calculation.overdue_interest_amount,
        overdueDays: calculation.overdue_days,
        totalAmount: calculation.total_amount,
        tariffSnapshot: {
          name: pledge.tariff.name,
          basePeriodDays: pledge.tariff.basePeriodDays,
          baseInterestRate: pledge.tariff.baseInterestRate,
          overdueDailyInterestRate: pledge.tariff.overdueDailyInterestRate,
          overduePeriodDays: pledge.tariff.overduePeriodDays,
        },
      });

      pledge.status = PledgeStatus.REDEEMED;
      await manager.save(Pledge, pledge);

      try {
        const savedRedemption = await manager.save(Redemption, redemption);
        return { redemption: RedemptionMapper.toGrpc(savedRedemption) };
      } catch (error: any) {
        if (error?.code === '23505') {
          throw conflict(BusinessError.PLEDGE_ALREADY_REDEEMED);
        }

        throw error;
      }
    });
  }

  private calculateForPledge(
    pledge: Pledge,
    redemptionDate: string,
  ): PawnContract.RedemptionCalculationResponse {
    try {
      const calculation = calculateRedemption({
        pledgeId: pledge.id,
        principalAmount: pledge.principalAmount,
        createdDate: String(pledge.createdDate),
        basePeriodEndDate: String(pledge.basePeriodEndDate),
        baseInterestRate: pledge.tariff.baseInterestRate,
        overdueDailyInterestRate: pledge.tariff.overdueDailyInterestRate,
        redemptionDate,
      });

      if (
        pledge.tariff.overduePeriodDays !== null &&
        calculation.overdueDays > pledge.tariff.overduePeriodDays
      ) {
        throw invalid(BusinessError.INVALID_REDEMPTION_DATE);
      }

      return {
        pledge_id: calculation.pledgeId,
        redemption_date: calculation.redemptionDate,
        principal_amount: calculation.principalAmount,
        base_interest_amount: calculation.baseInterestAmount,
        overdue_interest_amount: calculation.overdueInterestAmount,
        overdue_days: calculation.overdueDays,
        total_amount: calculation.totalAmount,
        total_interest_amount: calculation.totalInterestAmount,
      };
    } catch (error: any) {
      if (error.message === BusinessError.INVALID_REDEMPTION_DATE) {
        throw invalid(BusinessError.INVALID_REDEMPTION_DATE);
      }

      throw error;
    }
  }

  private safeResolveDate(value?: string): string {
    try {
      return resolveDate(value, this.dateProvider);
    } catch {
      throw invalid(BusinessError.INVALID_DATE);
    }
  }
}
