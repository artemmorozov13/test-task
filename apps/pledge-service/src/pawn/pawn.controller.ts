import { Controller } from '@nestjs/common';
import { Metadata } from '@grpc/grpc-js';
import { PawnContract } from 'grpc-contracts';
import { PledgesService } from './pledges/pledges.service';
import { RedemptionsService } from './redemptions/redemptions.service';
import { TariffsService } from './tariffs/tariffs.service';

@Controller()
@PawnContract.PawnServiceControllerMethods()
export class PawnController implements PawnContract.PawnServiceController {
  constructor(
    private readonly tariffsService: TariffsService,
    private readonly pledgesService: PledgesService,
    private readonly redemptionsService: RedemptionsService,
  ) {}

  listTariffs(request: PawnContract.ListTariffsRequest, metadata?: Metadata) {
    return this.tariffsService.listTariffs();
  }

  createPledge(request: PawnContract.CreatePledgeRequest, metadata?: Metadata) {
    return this.pledgesService.createPledge(request);
  }

  listPledges(request: PawnContract.ListPledgesRequest, metadata?: Metadata) {
    return this.pledgesService.listPledges(request);
  }

  listActiveClientPledges(request: PawnContract.ListActiveClientPledgesRequest, metadata?: Metadata) {
    return this.pledgesService.listActiveClientPledges(request);
  }

  previewRedemption(request: PawnContract.PreviewRedemptionRequest, metadata?: Metadata) {
    return this.redemptionsService.previewRedemption(request);
  }

  redeemPledge(request: PawnContract.RedeemPledgeRequest, metadata?: Metadata) {
    return this.redemptionsService.redeemPledge(request);
  }
}
