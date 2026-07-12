import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CatalogContract } from 'grpc-contracts';
import { Repository } from 'typeorm';
import { CategoriesService } from '../categories/categories.service';
import { ItemCategoryMapper } from '../categories/mappers/item-category.mapper';
import { parseCharacteristics, validateCharacteristics } from '../utils/characteristics.validator';
import { CatalogItem } from './entities/catalog-item.entity';
import { CatalogItemMapper } from './mappers/catalog-item.mapper';

@Injectable()
export class ItemsService {
  constructor(
    @InjectRepository(CatalogItem)
    private readonly items: Repository<CatalogItem>,
    private readonly categoriesService: CategoriesService,
  ) {}

  async validateCharacteristics(request: CatalogContract.ValidateItemCharacteristicsRequest) {
    const category = await this.categoriesService.findById(request.category_id);
    const characteristics = parseCharacteristics(request.characteristics_json);
    validateCharacteristics(category, characteristics);

    return { valid: true, category: ItemCategoryMapper.toGrpc(category) };
  }

  async createItem(request: CatalogContract.CreateCatalogItemRequest) {
    const category = await this.categoriesService.findById(request.category_id);
    const characteristics = parseCharacteristics(request.characteristics_json);
    validateCharacteristics(category, characteristics);

    const item = await this.items.save(
      this.items.create({
        category,
        categoryId: category.id,
        name: request.name.trim(),
        characteristics,
      }),
    );

    return { item: CatalogItemMapper.toGrpc(item) };
  }

  async getItem(request: CatalogContract.GetCatalogItemRequest) {
    const item = await this.items.findOne({
      where: { id: request.id },
      relations: { category: { section: true, parent: true } },
    });
    if (!item) {
      throw new NotFoundException('CATALOG_ITEM_NOT_FOUND');
    }

    return { item: CatalogItemMapper.toGrpc(item) };
  }

  async listItems(request: CatalogContract.ListCatalogItemsRequest) {
    const items = await this.items.find({
      where: request.category_id ? { categoryId: request.category_id } : {},
      relations: { category: { section: true, parent: true } },
      take: request.limit || 50,
      order: { createdAt: 'DESC' },
    });

    return { items: items.map(CatalogItemMapper.toGrpc) };
  }
}
