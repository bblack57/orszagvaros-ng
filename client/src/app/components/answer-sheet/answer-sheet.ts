import { TranslatePipe }  from '@ngx-translate/core';
import { FormControl, FormRecord, ReactiveFormsModule } from '@angular/forms';
import { Component, effect, inject, input, signal } from '@angular/core';
import { CategoryApi }    from '@/app/services/category-api';

@Component({
  selector: 'app-answer-sheet',
  imports: [ReactiveFormsModule, TranslatePipe],
  templateUrl: './answer-sheet.html',
})
export class AnswerSheet {
  private readonly categoryApi = inject(CategoryApi);

  readonly letter = input.required<string>();

  protected readonly categories = signal<string[]>([]);
  protected readonly form = new FormRecord<FormControl<string>>({});

  constructor() {
    this.categoryApi.getAll().subscribe((categories) => {
      for (const c of categories)
        this.form.addControl(c, new FormControl('', { nonNullable: true }));
      this.categories.set(categories);
    });

    effect(() => {
      const letter = this.letter();
      const start  = letter[0] + letter.slice(1).toLowerCase();
      for (const c of this.categories())
        this.form.controls[c].setValue(start);
    });
  }

}
