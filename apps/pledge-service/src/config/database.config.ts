import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { PledgeItem } from 'src/pawn/pledges/entities/pledge-item.entity';
import { Pledge } from 'src/pawn/pledges/entities/pledge.entity';
import { Redemption } from 'src/pawn/redemptions/entities/redemption.entity';
import { Tariff } from 'src/pawn/tariffs/entities/tariff.entity';

export const getPostgresConfig = (configService: ConfigService): TypeOrmModuleOptions => {
  const isDevelopment = configService.get<string>('NODE_ENV') === 'development';

  const config: TypeOrmModuleOptions = {
    type: 'postgres',
    host: configService.get<string>('POSTGRES_HOST'),
    port: Number(configService.get<number>('POSTGRES_PORT')),
    username: configService.get<string>('POSTGRES_USER'),
    password: configService.get<string>('POSTGRES_PASSWORD'),
    database: configService.get<string>('POSTGRES_DB'),
    entities: [
      Tariff,
      Pledge,
      PledgeItem,
      Redemption,
    ],
    synchronize: isDevelopment,
  };
  return config;
};
