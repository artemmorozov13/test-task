import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CatalogController } from './catalog.controller';
import { CategoriesService } from './categories/categories.service';
import { ItemCategory } from './categories/entities/item-category.entity';
import { CatalogItem } from './items/entities/catalog-item.entity';
import { ItemsService } from './items/items.service';
import { CatalogSection } from './sections/entities/catalog-section.entity';
import { SectionsService } from './sections/sections.service';

@Module({
  imports: [TypeOrmModule.forFeature([CatalogSection, ItemCategory, CatalogItem])],
  controllers: [CatalogController],
  providers: [SectionsService, CategoriesService, ItemsService],
})
export class CatalogModule {}
