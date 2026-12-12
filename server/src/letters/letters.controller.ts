//  src/letters/letters.controller.ts
import { LettersService } from '@/letters/letters.service';
import { DrawLetterDto }  from '@/letters/dto/draw-letter.dto';
import { Body, Controller, Get, HttpCode, Param, Post } from '@nestjs/common';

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
  
  @Post('draw')
  @HttpCode(200)
  draw(@Body() body: DrawLetterDto) {
    return this.lettersService.draw(body.exclude);
  }


}

