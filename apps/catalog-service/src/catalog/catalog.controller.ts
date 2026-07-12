import { Controller } from '@nestjs/common';
import { Metadata } from '@grpc/grpc-js';
import { CatalogContract } from 'grpc-contracts';
import { CategoriesService } from './categories/categories.service';
import { ItemsService } from './items/items.service';
import { SectionsService } from './sections/sections.service';

@Controller()
@CatalogContract.CatalogServiceControllerMethods()
export class CatalogController implements CatalogContract.CatalogServiceController {
  constructor(
    private readonly categoriesService: CategoriesService,
    private readonly itemsService: ItemsService,
    private readonly sectionsService: SectionsService,
  ) {}

  createCatalogSection(request: CatalogContract.CreateCatalogSectionRequest, metadata?: Metadata) {
    return this.sectionsService.createSection(request);
  }

  listCatalogSections(request: CatalogContract.ListCatalogSectionsRequest, metadata?: Metadata) {
    return this.sectionsService.listSections();
  }

  createItemCategory(request: CatalogContract.CreateItemCategoryRequest, metadata?: Metadata) {
    return this.categoriesService.createCategory(request);
  }

  getItemCategory(request: CatalogContract.GetItemCategoryRequest, metadata?: Metadata) {
    return this.categoriesService.getCategory(request);
  }

  listItemCategories(request: CatalogContract.ListItemCategoriesRequest, metadata?: Metadata) {
    return this.categoriesService.listCategories();
  }

  validateItemCharacteristics(
    request: CatalogContract.ValidateItemCharacteristicsRequest,
    metadata?: Metadata,
  ) {
    return this.itemsService.validateCharacteristics(request);
  }

  createCatalogItem(request: CatalogContract.CreateCatalogItemRequest, metadata?: Metadata) {
    return this.itemsService.createItem(request);
  }

  getCatalogItem(request: CatalogContract.GetCatalogItemRequest, metadata?: Metadata) {
    return this.itemsService.getItem(request);
  }

  listCatalogItems(request: CatalogContract.ListCatalogItemsRequest, metadata?: Metadata) {
    return this.itemsService.listItems(request);
  }
}
