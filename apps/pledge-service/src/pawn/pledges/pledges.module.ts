import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PledgeItem } from './entities/pledge-item.entity';
import { Pledge } from './entities/pledge.entity';
import { Tariff } from '../tariffs/entities/tariff.entity';
import { CatalogClientModule } from '../catalog/catalog-client.module';
import { ConsumerClientModule } from '../consumers/consumer-client.module';
import { TariffsModule } from '../tariffs/tariffs.module';
import { PledgesService } from './pledges.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Tariff, Pledge, PledgeItem]),
    CatalogClientModule,
    ConsumerClientModule,
    TariffsModule,
  ],
  providers: [PledgesService],
  exports: [PledgesService],
})
export class PledgesModule {}
