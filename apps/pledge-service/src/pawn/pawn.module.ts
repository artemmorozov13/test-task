import { Module } from '@nestjs/common';
import { PawnController } from './pawn.controller';
import { PledgesModule } from './pledges/pledges.module';
import { RedemptionsModule } from './redemptions/redemptions.module';
import { TariffsModule } from './tariffs/tariffs.module';

@Module({
  imports: [
    TariffsModule,
    PledgesModule,
    RedemptionsModule,
  ],
  controllers: [PawnController],
})
export class PawnModule {}
