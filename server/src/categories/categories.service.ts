//  src/categories/categories.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';

export const CATEGORIES = ['country', 'city', 'boy', 'girl', 'animal', 'plant', 'object'] as const;
export type Category    = (typeof CATEGORIES)[number];

@Injectable()
export class CategoriesService {
  findAll(): readonly Category[] {
    return CATEGORIES;
  }

  findOne(key: string): { key: Category } {
    const category = CATEGORIES.find((c) => c === key);
    if (!category) {
      throw new NotFoundException({ code: 'CATEGORY_NOT_FOUND' });
    }
    return { key: category };
  }

}
