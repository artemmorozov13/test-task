import { ConflictException, Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CatalogContract } from 'grpc-contracts';
import { Repository } from 'typeorm';
import { ItemCategory } from './entities/item-category.entity';
import { ItemCategoryMapper } from './mappers/item-category.mapper';
import { SectionsService } from '../sections/sections.service';

@Injectable()
export class CategoriesService implements OnModuleInit {
  constructor(
    @InjectRepository(ItemCategory)
    private readonly categories: Repository<ItemCategory>,
    private readonly sectionsService: SectionsService,
  ) {}

  async onModuleInit(): Promise<void> {
    await this.seedCategories();
  }

  async createCategory(request: CatalogContract.CreateItemCategoryRequest) {
    const existing = await this.categories.findOne({ where: { code: request.code } });
    if (existing) {
      throw new ConflictException('ITEM_CATEGORY_ALREADY_EXISTS');
    }

    const section = await this.sectionsService.findById(request.section_id);
    const parent = request.parent_id ? await this.findById(request.parent_id) : null;
    const category = await this.categories.save(
      this.categories.create({
        section,
        sectionId: section.id,
        parent,
        parentId: parent?.id ?? null,
        name: request.name,
        code: request.code,
        characteristics: request.characteristics.map((field) => ({
          code: field.code,
          name: field.name,
          type: field.type as any,
          required: field.required,
          enumValues: field.enum_values,
        })),
      }),
    );

    return { category: ItemCategoryMapper.toGrpc(category) };
  }

  async getCategory(request: CatalogContract.GetItemCategoryRequest) {
    const category = await this.findById(request.id);
    return { category: ItemCategoryMapper.toGrpc(category) };
  }

  async listCategories(): Promise<CatalogContract.ItemCategoryListResponse> {
    const categories = await this.categories.find({
      relations: { section: true, parent: true },
      order: { name: 'ASC' },
    });
    return { categories: categories.map(ItemCategoryMapper.toGrpc) };
  }

  async findById(id: string): Promise<ItemCategory> {
    const category = await this.categories.findOne({
      where: { id },
      relations: { section: true, parent: true },
    });
    if (!category) {
      throw new NotFoundException('ITEM_CATEGORY_NOT_FOUND');
    }

    return category;
  }

  private async seedCategories(): Promise<void> {
    if (await this.categories.count()) {
      return;
    }

    const electronics = await this.sectionsService.findByCode('electronics');
    const computers = await this.categories.save(
      this.categories.create({
        section: electronics,
        sectionId: electronics.id,
        parentId: null,
        name: 'Компьютер',
        code: 'computer',
        characteristics: [],
      }),
    );

    await this.categories.save([
      this.categories.create({
        section: electronics,
        sectionId: electronics.id,
        parent: computers,
        parentId: computers.id,
        name: 'Смартфон',
        code: 'smartphone',
        characteristics: [
          { code: 'model', name: 'Модель', type: 'string', required: true },
          { code: 'memoryGb', name: 'Объем памяти', type: 'number', required: true },
          {
            code: 'screenCondition',
            name: 'Состояние экрана',
            type: 'enum',
            required: true,
            enumValues: ['perfect', 'scratched', 'cracked'],
          },
        ],
      }),
      this.categories.create({
        section: electronics,
        sectionId: electronics.id,
        parent: computers,
        parentId: computers.id,
        name: 'Монитор',
        code: 'monitor',
        characteristics: [
          { code: 'diagonalInches', name: 'Диагональ', type: 'number', required: true },
          { code: 'resolution', name: 'Разрешение', type: 'string', required: true },
          { code: 'hasScratches', name: 'Наличие царапин', type: 'boolean', required: true },
        ],
      }),
    ]);
  }
}
