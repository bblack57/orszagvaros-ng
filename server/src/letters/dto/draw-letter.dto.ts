//  src/letters/dto/draw-letter.dto.ts
import { ArrayUnique, IsArray, IsIn, IsOptional } from 'class-validator';
import { LETTERS, type Letter }                   from '@/letters/letters.service';

export class DrawLetterDto {
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsIn(LETTERS, { each: true })
  exclude?: Letter[];
}
