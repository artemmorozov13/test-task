import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';

export const BusinessError = {
  CLIENT_NOT_FOUND: 'CLIENT_NOT_FOUND',
  CLIENT_ALREADY_EXISTS: 'CLIENT_ALREADY_EXISTS',
  TARIFF_NOT_FOUND: 'TARIFF_NOT_FOUND',
  INVALID_TARIFF: 'INVALID_TARIFF',
  ITEM_CATEGORY_NOT_FOUND: 'ITEM_CATEGORY_NOT_FOUND',
  CATALOG_ITEM_NOT_FOUND: 'CATALOG_ITEM_NOT_FOUND',
  INVALID_ITEM_CHARACTERISTICS: 'INVALID_ITEM_CHARACTERISTICS',
  PLEDGE_MUST_HAVE_ITEMS: 'PLEDGE_MUST_HAVE_ITEMS',
  INVALID_APPRAISED_AMOUNT: 'INVALID_APPRAISED_AMOUNT',
  PLEDGE_NOT_FOUND: 'PLEDGE_NOT_FOUND',
  PLEDGE_ALREADY_REDEEMED: 'PLEDGE_ALREADY_REDEEMED',
  INVALID_PLEDGE_STATUS: 'INVALID_PLEDGE_STATUS',
  INVALID_DATE: 'INVALID_DATE',
  INVALID_REDEMPTION_DATE: 'INVALID_REDEMPTION_DATE',
} as const;

export type BusinessErrorCode = (typeof BusinessError)[keyof typeof BusinessError];

export const notFound = (code: BusinessErrorCode): NotFoundException =>
  new NotFoundException(code);

export const conflict = (code: BusinessErrorCode): ConflictException =>
  new ConflictException(code);

export const invalid = (code: BusinessErrorCode): BadRequestException =>
  new BadRequestException(code);
