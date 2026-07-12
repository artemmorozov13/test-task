export type CharacteristicType = 'string' | 'number' | 'boolean' | 'enum';

export interface CharacteristicDefinition {
  code: string;
  name: string;
  type: CharacteristicType;
  required: boolean;
  enum_values: string[];
}

export interface ItemCategory {
  id: string;
  section_id: string;
  section_code: string;
  section_name: string;
  parent_id?: string;
  name: string;
  code: string;
  characteristics: CharacteristicDefinition[];
}

export interface ItemCategoryListResponse {
  categories: ItemCategory[];
}

export interface ItemCategoryResponse {
  category: ItemCategory;
}

export interface CharacteristicDefinitionDto {
  code: string;
  name: string;
  type: CharacteristicType;
  required: boolean;
  enumValues?: string[];
}

export interface CreateItemCategoryDto {
  sectionId: string;
  parentId?: string;
  name: string;
  code: string;
  characteristics: CharacteristicDefinitionDto[];
}
