import { TranslatePipe }              from '@ngx-translate/core';
import { Component, inject, input, signal } from '@angular/core';
import { RoundResult }                from '@/app/services/round-api';
import { CategoryApi }                from '@/app/services/category-api';

@Component({
  selector: 'app-round-results',
  imports: [TranslatePipe],
  templateUrl: './round-results.html',
})
export class RoundResults {
  private readonly categoryApi = inject(CategoryApi);

  readonly results = input.required<RoundResult[]>();
  readonly myId    = input<string | null>(null);

  protected readonly categories = signal<string[]>([]);

  constructor() {
    this.categoryApi.getAll().subscribe((categories) => this.categories.set(categories));
  }

}
