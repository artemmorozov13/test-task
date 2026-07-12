export interface CatalogSection {
  id: string;
  name: string;
  code: string;
}

export interface CatalogSectionListResponse {
  sections: CatalogSection[];
}

export interface CatalogSectionResponse {
  section: CatalogSection;
}

export interface CreateCatalogSectionDto {
  name: string;
  code: string;
}
