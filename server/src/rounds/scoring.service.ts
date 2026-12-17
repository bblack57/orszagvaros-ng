import { Injectable }   from '@nestjs/common';
import { GameLanguage } from '@/rooms/room.entity';
import { CATEGORIES, Category } from '@/categories/categories.service';

const HU_DIGRAPHS = ['dzs', 'cs', 'dz', 'gy', 'ly', 'ny', 'sz', 'ty', 'zs'];

export interface ScoringInput {
  userId: string;
  answers: Partial<Record<Category, string>>;
}

export interface ScoringResult {
  userId: string;
  scores: Partial<Record<Category, number>>;
  total: number;
}

@Injectable()
export class ScoringService {
  score(letter: string, language: GameLanguage, rows: ScoringInput[]): ScoringResult[] {
    const counts = new Map<string, number>();
    for (const row of rows)
      for (const c of CATEGORIES) {
        const value = row.answers[c] ?? '';
        if (this.isValid(value, letter, language)) {
          const key = `${c}|${this.normalize(value)}`;
          counts.set(key, (counts.get(key) ?? 0) + 1);
        }
      }

    return rows.map((row) => {
      const scores: Partial<Record<Category, number>> = {};
      let total = 0;
      for (const c of CATEGORIES) {
        const value = row.answers[c] ?? '';
        let points = 0;
        if (this.isValid(value, letter, language))
          points = (counts.get(`${c}|${this.normalize(value)}`) ?? 0) > 1 ? 0.5 : 1;
        scores[c] = points;
        total += points;
      }
      return { userId: row.userId, scores, total };
    });
  }

  private normalize(value: string): string {
    return value.trim().replace(/\s+/g, ' ').toLocaleLowerCase('hu');
  }

  private isValid(value: string, letter: string, language: GameLanguage): boolean {
    const v = this.normalize(value);
    const l = letter.toLocaleLowerCase('hu');
    if (v.length <= l.length || !v.startsWith(l)) return false;
    if (language !== 'hu') return true;
    return !HU_DIGRAPHS.some((d) => d.length > l.length && d.startsWith(l) && v.startsWith(d));
  }

}
