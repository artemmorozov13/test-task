import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ArrayMinSize,
  IsArray,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreatePledgeItemDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  categoryId: string;

  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID()
  catalogItemId?: string;

  @ApiProperty({ example: 'iPhone 14 Pro' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: { model: 'iPhone 14 Pro', memoryGb: 256, screenCondition: 'perfect' } })
  @IsObject()
  characteristics: Record<string, unknown>;

  @ApiProperty({ example: '30000.00' })
  @IsString()
  @Matches(/^\d+(\.\d{1,2})?$/)
  appraisedAmount: string;
}

export class CreatePledgeDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  tariffId: string;

  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  clientId: string;

  @ApiPropertyOptional({ example: '2026-07-10' })
  @IsOptional()
  @IsString()
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  createdDate?: string;

  @ApiProperty({ type: [CreatePledgeItemDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreatePledgeItemDto)
  items: CreatePledgeItemDto[];
}

export class RedemptionDateDto {
  @ApiPropertyOptional({ example: '2026-07-20' })
  @IsOptional()
  @IsString()
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  redemptionDate?: string;
}
