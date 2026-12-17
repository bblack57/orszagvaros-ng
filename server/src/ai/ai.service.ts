import { ConfigService }      from '@nestjs/config';
import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository }   from '@nestjs/typeorm';
import { AnswerCheck }        from '@/ai/answer-check.entity';
import { In, MoreThanOrEqual, Repository } from 'typeorm';
import type { GameLanguage }  from '@/rooms/room.entity';
import type { Category }      from '@/categories/categories.service';

export interface CheckItem {
  category: Category;
  answer: string;            // normalizált: kisbetűs, szóközök rendezve
}

interface GeminiResponse {
  candidates?: { content?: { parts?: { text?: string }[] } }[];
}

const TIMEOUT_MS = 15_000;
const LANGUAGE_NAMES: Record<GameLanguage, string> = { hu: 'magyar', en: 'angol' };

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);

  constructor(
    @InjectRepository(AnswerCheck) private readonly checksRepo: Repository<AnswerCheck>,
    private readonly config: ConfigService,
  ) {}

  static key(category: string, answer: string): string {
    return `${category}|${answer}`;
  }

  async check(language: GameLanguage, items: CheckItem[], askAi = true): Promise<Map<string, boolean>> {
    const verdicts = new Map<string, boolean>();
    const unique   = [...new Map(items.map((i) => [AiService.key(i.category, i.answer), i])).values()];
    if (!unique.length) return verdicts;

    const cached = await this.checksRepo.findBy({ language, answer: In(unique.map((i) => i.answer)) });
    for (const c of cached) verdicts.set(AiService.key(c.category, c.answer), c.valid);

    const missing = unique.filter((i) => !verdicts.has(AiService.key(i.category, i.answer)));
    if (!missing.length || !askAi) return verdicts;

    if (await this.limitReached(missing.length)) return verdicts;

    const fresh = await this.askGemini(language, missing);
    if (!fresh) return verdicts;

    const rows: Partial<AnswerCheck>[] = [];
    missing.forEach((item, id) => {
      const valid = fresh.get(id);
      if (valid === undefined) return;
      verdicts.set(AiService.key(item.category, item.answer), valid);
      rows.push({ language, category: item.category, answer: item.answer, valid, source: 'gemini' });
    });
    if (rows.length)
      await this.checksRepo.upsert(rows, ['language', 'category', 'answer']);

    return verdicts;
  }

  private async limitReached(count: number): Promise<boolean> {
    const limit = this.config.get<number>('AI_DAILY_LIMIT', 500);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const used = await this.checksRepo.countBy({ createdAt: MoreThanOrEqual(today) });
    if (used + count <= limit) return false;

    this.logger.warn(`Napi AI-korlát elérve (${used}/${limit})`);
    return true;
  }

  private async askGemini(language: GameLanguage, items: CheckItem[]): Promise<Map<number, boolean> | null> {
    const apiKey = this.config.get<string>('GEMINI_API_KEY');
    if (!apiKey) return null;
    const model = this.config.get<string>('GEMINI_MODEL');

    const list   = items.map((item, id) => ({ id, category: item.category, answer: item.answer }));
    const prompt =
      `Ország-város játék, a játék nyelve: ${LANGUAGE_NAMES[language]}. ` +
      'Kategóriák: country = ország, city = város vagy település, boy = fiú keresztnév, girl = lány keresztnév, ' +
      'animal = állat, plant = növény, object = tárgy. ' +
      'Döntsd el mindegyik válaszról, hogy létező, helyesen leírt, a kategóriába illő szó-e ezen a nyelven. ' +
      'A kis- és nagybetű nem számít. Kitalált vagy elírt szó nem jó. ' +
      `Válaszok: ${JSON.stringify(list)}`;

    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST',
        headers: { 'x-goog-api-key': apiKey, 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(TIMEOUT_MS),
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: 'application/json',
            responseJsonSchema: {
              type: 'array',
              items: {
                type: 'object',
                properties: { id: { type: 'integer' }, valid: { type: 'boolean' } },
                required: ['id', 'valid'],
              },
            },
          },
        }),
      });
      if (!res.ok) {
        this.logger.warn(`Gemini HTTP ${res.status}`);
        return null;
      }

      const data = (await res.json()) as GeminiResponse;
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '[]';
      const parsed = JSON.parse(text) as { id: number; valid: boolean }[];
      return new Map(parsed.map((p) => [p.id, p.valid]));
    } catch (err) {
      this.logger.warn(`Gemini hiba: ${(err as Error).message}`);
      return null;
    }
  }

}
