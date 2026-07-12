import { Body, Controller, Get, Inject, OnModuleInit, Param, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiQuery, ApiTags } from '@nestjs/swagger';
import { Metadata } from '@grpc/grpc-js';
import { ClientGrpc } from '@nestjs/microservices';
import { CatalogContract, GRPC_CLIENTS } from 'grpc-contracts';
import { lastValueFrom } from 'rxjs';
import { CreateCatalogItemDto, CreateCatalogSectionDto, CreateItemCategoryDto } from './dto/catalog.dto';

@ApiTags('Catalog')
@Controller('catalog')
export class CatalogController implements OnModuleInit {
  private catalogService: CatalogContract.CatalogServiceClient;

  constructor(@Inject(GRPC_CLIENTS.CATALOG) private readonly client: ClientGrpc) {}

  onModuleInit() {
    this.catalogService = this.client.getService<CatalogContract.CatalogServiceClient>(
      CatalogContract.CATALOG_SERVICE_NAME,
    );
  }

  @Post('sections')
  @ApiOperation({ summary: 'Create catalog section' })
  createSection(@Body() dto: CreateCatalogSectionDto) {
    return lastValueFrom(this.catalogService.createCatalogSection(dto, new Metadata()));
  }

  @Get('sections')
  @ApiOperation({ summary: 'List catalog sections' })
  listSections() {
    return lastValueFrom(this.catalogService.listCatalogSections({}, new Metadata()));
  }

  @Post('categories')
  @ApiOperation({ summary: 'Create catalog category or subcategory' })
  createCategory(@Body() dto: CreateItemCategoryDto) {
    return lastValueFrom(
      this.catalogService.createItemCategory(
        {
          section_id: dto.sectionId,
          parent_id: dto.parentId,
          name: dto.name,
          code: dto.code,
          characteristics: dto.characteristics.map((field) => ({
            code: field.code,
            name: field.name,
            type: field.type,
            required: field.required,
            enum_values: field.enumValues ?? [],
          })),
        },
        new Metadata(),
      ),
    );
  }

  @Get('categories')
  @ApiOperation({ summary: 'List catalog categories and subcategories' })
  listCategories() {
    return lastValueFrom(this.catalogService.listItemCategories({}, new Metadata()));
  }

  @Post('items')
  @ApiOperation({ summary: 'Create catalog item' })
  createItem(@Body() dto: CreateCatalogItemDto) {
    return lastValueFrom(
      this.catalogService.createCatalogItem(
        {
          category_id: dto.categoryId,
          name: dto.name,
          characteristics_json: JSON.stringify(dto.characteristics),
        },
        new Metadata(),
      ),
    );
  }

  @Get('items')
  @ApiOperation({ summary: 'List catalog items' })
  @ApiQuery({ name: 'categoryId', required: false })
  @ApiQuery({ name: 'limit', required: false })
  listItems(@Query('categoryId') categoryId?: string, @Query('limit') limit?: number) {
    return lastValueFrom(
      this.catalogService.listCatalogItems(
        { category_id: categoryId, limit: Number(limit) || 50 },
        new Metadata(),
      ),
    );
  }

  @Get('items/:id')
  @ApiOperation({ summary: 'Get catalog item by id' })
  @ApiParam({ name: 'id', format: 'uuid' })
  getItem(@Param('id') id: string) {
    return lastValueFrom(this.catalogService.getCatalogItem({ id }, new Metadata()));
  }
}
