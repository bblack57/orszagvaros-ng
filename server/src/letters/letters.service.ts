//  src/letters/letters.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';

export const LETTERS  = ['A', 'B', 'C', 'CS', 'D', 'E', 'F', 'G', 'GY', 'H', 'I', 'J', 'K', 'L', 'LY', 'M', 'N', 'NY', 'O', 'Ö', 'P', 'R', 'S', 'SZ', 'T', 'TY', 'U', 'Ü', 'V', 'Z', 'ZS'] as const;
export type Letter    = (typeof LETTERS)[number];

@Injectable()
export class LettersService {
  findAll(): readonly Letter[] {
    return LETTERS;
  }

  findOne(key: string): { key: Letter } {
    const letter = LETTERS.find((l) => l === key);
    if (!letter) {
      throw new NotFoundException({ code: 'LETTER_NOT_FOUND' });
    }
    return { key: letter };
  }
}
