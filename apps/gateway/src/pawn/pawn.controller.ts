import {
  Body,
  Controller,
  Get,
  Inject,
  OnModuleInit,
  Param,
  Post,
} from '@nestjs/common';
import { ApiBody, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { Metadata } from '@grpc/grpc-js';
import { ClientGrpc } from '@nestjs/microservices';
import { GRPC_CLIENTS, PawnContract } from 'grpc-contracts';
import { lastValueFrom } from 'rxjs';
import { CreatePledgeDto, RedemptionDateDto } from './dto/pawn.dto';

@ApiTags('Pawn')
@Controller('pawn')
export class PawnController implements OnModuleInit {
  private pawnService: PawnContract.PawnServiceClient;

  constructor(@Inject(GRPC_CLIENTS.PAWN) private readonly client: ClientGrpc) {}

  onModuleInit() {
    this.pawnService = this.client.getService<PawnContract.PawnServiceClient>(
      PawnContract.PAWN_SERVICE_NAME,
    );
  }

  @Get('tariffs')
  @ApiOperation({ summary: 'List pawn tariffs' })
  listTariffs() {
    return lastValueFrom(this.pawnService.listTariffs({}, new Metadata()));
  }

  @Post('pledges')
  @ApiOperation({ summary: 'Create pledge with items' })
  createPledge(@Body() dto: CreatePledgeDto) {
    return lastValueFrom(
      this.pawnService.createPledge(
        {
          tariff_id: dto.tariffId,
          client_id: dto.clientId,
          created_date: dto.createdDate,
          items: dto.items.map((item) => ({
            category_id: item.categoryId,
            name: item.name,
            characteristics_json: JSON.stringify(item.characteristics),
            appraised_amount: item.appraisedAmount,
            catalog_item_id: item.catalogItemId,
          })),
        },
        new Metadata(),
      ),
    );
  }

  @Get('pledges')
  @ApiOperation({ summary: 'List pledges' })
  listPledges() {
    return lastValueFrom(this.pawnService.listPledges({}, new Metadata()));
  }

  @Get('clients/:clientId/pledges/active')
  @ApiOperation({ summary: 'List active pledges for selected client' })
  @ApiParam({ name: 'clientId', format: 'uuid' })
  listActiveClientPledges(@Param('clientId') clientId: string) {
    return lastValueFrom(
      this.pawnService.listActiveClientPledges({ client_id: clientId }, new Metadata()),
    );
  }

  @Post('pledges/:pledgeId/redemption-preview')
  @ApiOperation({ summary: 'Preview redemption amount without changing pledge state' })
  @ApiParam({ name: 'pledgeId', format: 'uuid' })
  @ApiBody({ type: RedemptionDateDto })
  previewRedemption(@Param('pledgeId') pledgeId: string, @Body() dto: RedemptionDateDto) {
    return lastValueFrom(
      this.pawnService.previewRedemption(
        { pledge_id: pledgeId, redemption_date: dto.redemptionDate },
        new Metadata(),
      ),
    );
  }

  @Post('pledges/:pledgeId/redeem')
  @ApiOperation({ summary: 'Redeem pledge and persist financial operation' })
  @ApiParam({ name: 'pledgeId', format: 'uuid' })
  @ApiBody({ type: RedemptionDateDto })
  redeemPledge(@Param('pledgeId') pledgeId: string, @Body() dto: RedemptionDateDto) {
    return lastValueFrom(
      this.pawnService.redeemPledge(
        { pledge_id: pledgeId, redemption_date: dto.redemptionDate },
        new Metadata(),
      ),
    );
  }
}
