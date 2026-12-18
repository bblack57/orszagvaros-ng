import { TranslatePipe }                     from '@ngx-translate/core';
import { Component, inject, input, signal }  from '@angular/core';
import { CategoryApi }                       from '@/app/services/category-api';
import { HistoryItem }                       from '@/app/services/round-api';
import { isAiRejected, scoreClass }          from '@/app/components/round-results/round-results';

@Component({
  selector: 'app-answer-history',
  imports: [TranslatePipe],
  templateUrl: './answer-history.html',
})
export class AnswerHistory {
  private readonly categoryApi = inject(CategoryApi);

  readonly items = input.required<HistoryItem[]>();

  protected readonly categories = signal<string[]>([]);
  protected readonly cellClass  = scoreClass;
  protected readonly aiRejected = isAiRejected;

  constructor() {
    this.categoryApi.getAll().subscribe((categories) => this.categories.set(categories));
  }

}
