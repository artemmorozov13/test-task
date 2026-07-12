import { BadRequestException } from '@nestjs/common';
import { ItemCategory } from '../categories/entities/item-category.entity';

export function parseCharacteristics(json: string): Record<string, unknown> {
  try {
    const parsed = JSON.parse(json);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error();
    }

    return parsed;
  } catch {
    throw invalidCharacteristics();
  }
}

export function validateCharacteristics(
  category: ItemCategory,
  characteristics: Record<string, unknown>,
): void {
  const allowedCodes = new Set(category.characteristics.map((field) => field.code));

  for (const key of Object.keys(characteristics)) {
    if (!allowedCodes.has(key)) {
      throw invalidCharacteristics();
    }
  }

  for (const field of category.characteristics) {
    const value = characteristics[field.code];

    if (field.required && (value === undefined || value === null || value === '')) {
      throw invalidCharacteristics();
    }

    if (value === undefined || value === null) {
      continue;
    }

    if (field.type === 'number' && typeof value !== 'number') {
      throw invalidCharacteristics();
    }

    if (field.type === 'string' && typeof value !== 'string') {
      throw invalidCharacteristics();
    }

    if (field.type === 'boolean' && typeof value !== 'boolean') {
      throw invalidCharacteristics();
    }

    if (
      field.type === 'enum' &&
      (typeof value !== 'string' || !field.enumValues?.includes(value))
    ) {
      throw invalidCharacteristics();
    }
  }
}

function invalidCharacteristics(): BadRequestException {
  return new BadRequestException('INVALID_ITEM_CHARACTERISTICS');
}
