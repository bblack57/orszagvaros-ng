import { Injectable }   from '@nestjs/common';
import { GameLanguage } from '@/rooms/room.entity';
import { CATEGORIES, Category } from '@/categories/categories.service';

const HU_DIGRAPHS = ['dzs', 'cs', 'dz', 'gy', 'ly', 'ny', 'sz', 'ty', 'zs'];

export interface ScoringInput {
  userId: string;
  answers: Partial<Record<Category, string>>;
  overrides?: Partial<Record<Category, boolean>>;
}

export interface ScoringResult {
  userId: string;
  scores: Partial<Record<Category, number>>;
  total: number;
}

@Injectable()
export class ScoringService {
  score(letter: string, language: GameLanguage, rows: ScoringInput[], ai = new Map<string, boolean>()): ScoringResult[] {
    const counts = new Map<string, number>();
    for (const row of rows)
      for (const c of CATEGORIES) {
        if (this.accepted(row, c, letter, language, ai)) {
          const key = `${c}|${this.normalize(row.answers[c] ?? '')}`;
          counts.set(key, (counts.get(key) ?? 0) + 1);
        }
      }

    return rows.map((row) => {
      const scores: Partial<Record<Category, number>> = {};
      let total = 0;
      for (const c of CATEGORIES) {
        let points = 0;
        if (this.accepted(row, c, letter, language, ai))
          points = (counts.get(`${c}|${this.normalize(row.answers[c] ?? '')}`) ?? 0) > 1 ? 0.5 : 1;
        scores[c] = points;
        total += points;
      }
      return { userId: row.userId, scores, total };
    });
  }

  candidates(letter: string, language: GameLanguage, rows: ScoringInput[]): { category: Category; answer: string }[] {
    const result: { category: Category; answer: string }[] = [];
    for (const row of rows)
      for (const c of CATEGORIES) {
        const value = row.answers[c] ?? '';
        if (this.isValid(value, letter, language))
          result.push({ category: c, answer: this.normalize(value) });
      }
    return result;
  }

  rejectedByAi(letter: string, language: GameLanguage, row: ScoringInput, ai: Map<string, boolean>): Category[] {
    return CATEGORIES.filter((c) => {
      const value = row.answers[c] ?? '';
      return this.isValid(value, letter, language) && ai.get(`${c}|${this.normalize(value)}`) === false;
    });
  }

  private accepted(row: ScoringInput, c: Category, letter: string, language: GameLanguage, ai: Map<string, boolean>): boolean {
    const value = row.answers[c] ?? '';
    if (!value.trim()) return false;
    const override = row.overrides?.[c];
    if (override !== undefined) return override;
    if (!this.isValid(value, letter, language)) return false;
    return ai.get(`${c}|${this.normalize(value)}`) ?? true;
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
