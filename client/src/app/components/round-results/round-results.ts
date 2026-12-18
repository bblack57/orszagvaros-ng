import { TranslatePipe }              from '@ngx-translate/core';
import { Component, inject, input, output, signal } from '@angular/core';
import { CategoryApi }                from '@/app/services/category-api';
import { RoundResult }                from '@/app/services/round-api';

export interface Verdict {
  userId:   string;
  category: string;
  valid:    boolean | null;
}

export type ScoredRow = Pick<RoundResult, 'answers' | 'scores' | 'overrides' | 'aiRejected'>;

export function isAiRejected(r: ScoredRow, c: string): boolean {
  return r.overrides[c] === undefined && r.aiRejected.includes(c);
}

export function isRejected(r: ScoredRow, c: string): boolean {
  return r.overrides[c] === false || isAiRejected(r, c);
}

export function scoreClass(r: ScoredRow, c: string): string {
  if (isRejected(r, c)) return 'text-bg-danger';
  const points = r.scores[c] ?? 0;
  if (points === 1)   return 'text-bg-success';
  if (points === 0.5) return 'text-bg-info';
  return 'text-bg-secondary';
}

@Component({
  selector: 'app-round-results',
  imports: [TranslatePipe],
  templateUrl: './round-results.html',
})
export class RoundResults {
  private readonly categoryApi = inject(CategoryApi);

  readonly results  = input.required<RoundResult[]>();
  readonly myId     = input<string | null>(null);
  readonly editable = input(false);
  readonly verdict  = output<Verdict>();

  protected readonly categories = signal<string[]>([]);

  constructor() {
    this.categoryApi.getAll().subscribe((categories) => this.categories.set(categories));
  }

  protected aiRejected(r: RoundResult, c: string): boolean {
    return isAiRejected(r, c);
  }

  protected rejected(r: RoundResult, c: string): boolean {
    return isRejected(r, c);
  }

  protected cellClass(r: RoundResult, c: string): string {
    return scoreClass(r, c);
  }

  protected toggle(r: RoundResult, c: string) {
    if (!this.editable() || !r.answers[c]) return;
    let valid: boolean | null;
    if (r.overrides[c] !== undefined) valid = null;
    else if (this.aiRejected(r, c))   valid = true;
    else                              valid = false;
    this.verdict.emit({ userId: r.userId, category: c, valid });
  }

}
