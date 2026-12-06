//  src/categories/categories.controller.ts
import { Controller, Get, Param } from '@nestjs/common';
import { CategoriesService }      from '@/categories/categories.service';

@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Get()
  findAll() {
    return this.categoriesService.findAll();
  }

  @Get(':key')
  findOne(@Param('key') key: string) {
    return this.categoriesService.findOne(key);
  }
  
}
