import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { ItemCategory } from 'src/catalog/categories/entities/item-category.entity';
import { CatalogItem } from 'src/catalog/items/entities/catalog-item.entity';
import { CatalogSection } from 'src/catalog/sections/entities/catalog-section.entity';

export const getPostgresConfig = (configService: ConfigService): TypeOrmModuleOptions => {
  const isDevelopment = configService.get<string>('NODE_ENV') === 'development';

  return {
    type: 'postgres',
    host: configService.get<string>('POSTGRES_HOST'),
    port: Number(configService.get<number>('POSTGRES_PORT')),
    username: configService.get<string>('POSTGRES_USER'),
    password: configService.get<string>('POSTGRES_PASSWORD'),
    database: configService.get<string>('POSTGRES_DB'),
    entities: [CatalogSection, ItemCategory, CatalogItem],
    synchronize: isDevelopment,
  };
};
