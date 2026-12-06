//  src/letters/letters.controller.ts
import { Controller, Get, Param } from '@nestjs/common';
import { LettersService } from '@/letters/letters.service';

@Controller('letters')
export class LettersController {
  constructor(private readonly lettersService: LettersService) {}

  @Get()
  findAll() {
    return this.lettersService.findAll();
  }

  @Get(':key')
  findOne(@Param('key') key: string) {
    return this.lettersService.findOne(key);
  }

}

