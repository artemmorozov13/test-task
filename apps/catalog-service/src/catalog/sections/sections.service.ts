import { ConflictException, Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CatalogContract } from 'grpc-contracts';
import { Repository } from 'typeorm';
import { CatalogSection } from './entities/catalog-section.entity';
import { CatalogSectionMapper } from './mappers/catalog-section.mapper';

@Injectable()
export class SectionsService implements OnModuleInit {
  constructor(
    @InjectRepository(CatalogSection)
    private readonly sections: Repository<CatalogSection>,
  ) {}

  async onModuleInit(): Promise<void> {
    await this.seedSections();
  }

  async createSection(request: CatalogContract.CreateCatalogSectionRequest) {
    const existing = await this.sections.findOne({ where: { code: request.code } });
    if (existing) {
      throw new ConflictException('CATALOG_SECTION_ALREADY_EXISTS');
    }

    const section = await this.sections.save(
      this.sections.create({ name: request.name, code: request.code }),
    );

    return { section: CatalogSectionMapper.toGrpc(section) };
  }

  async listSections(): Promise<CatalogContract.CatalogSectionListResponse> {
    const sections = await this.sections.find({ order: { name: 'ASC' } });
    return { sections: sections.map(CatalogSectionMapper.toGrpc) };
  }

  async findById(id: string): Promise<CatalogSection> {
    const section = await this.sections.findOne({ where: { id } });
    if (!section) {
      throw new NotFoundException('CATALOG_SECTION_NOT_FOUND');
    }

    return section;
  }

  async findByCode(code: string): Promise<CatalogSection> {
    const section = await this.sections.findOne({ where: { code } });
    if (!section) {
      throw new NotFoundException('CATALOG_SECTION_NOT_FOUND');
    }

    return section;
  }

  private async seedSections(): Promise<void> {
    if (await this.sections.count()) {
      return;
    }

    await this.sections.save([
      this.sections.create({ name: 'Техника', code: 'electronics' }),
    ]);
  }
}
