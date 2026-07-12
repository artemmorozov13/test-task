import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsArray, IsBoolean, IsNotEmpty, IsObject, IsOptional, IsString, IsUUID } from 'class-validator';

export class CharacteristicDefinitionDto {
  @ApiProperty({ example: 'memoryGb' })
  @IsString()
  code: string;

  @ApiProperty({ example: 'Объем памяти' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'number', enum: ['string', 'number', 'boolean', 'enum'] })
  @IsString()
  type: string;

  @ApiProperty({ example: true })
  @IsBoolean()
  required: boolean;

  @ApiPropertyOptional({ example: ['perfect', 'scratched', 'cracked'] })
  @IsOptional()
  @IsArray()
  enumValues?: string[];
}

export class CreateCatalogSectionDto {
  @ApiProperty({ example: 'Техника' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'electronics' })
  @IsString()
  @IsNotEmpty()
  code: string;
}

export class CreateItemCategoryDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  sectionId: string;

  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID()
  parentId?: string;

  @ApiProperty({ example: 'Компьютер' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'computer' })
  @IsString()
  code: string;

  @ApiProperty({ type: [CharacteristicDefinitionDto] })
  @IsArray()
  characteristics: CharacteristicDefinitionDto[];
}

export class CreateCatalogItemDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  categoryId: string;

  @ApiProperty({ example: 'MacBook Pro 14' })
  @IsString()
  name: string;

  @ApiProperty({ example: { model: 'MacBook Pro', memoryGb: 16 } })
  @IsObject()
  characteristics: Record<string, unknown>;
}
