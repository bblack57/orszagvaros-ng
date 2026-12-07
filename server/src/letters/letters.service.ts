//  src/letters/letters.service.ts
import { randomInt } from 'node:crypto';
import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';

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

  draw(exclude: readonly Letter[] = []): { key: Letter } {
    const available = LETTERS.filter((l) => !exclude.includes(l));
    if (available.length === 0) {
      throw new ConflictException({ code: 'NO_LETTERS_LEFT' });
    }
    return { key: available[randomInt(available.length)] };
  }

}
