import { TranslatePipe }  from '@ngx-translate/core';
import { FormControl, FormRecord, ReactiveFormsModule } from '@angular/forms';
import { Component, effect, inject, input, output, signal } from '@angular/core';
import { CategoryApi }    from '@/app/services/category-api';

@Component({
  selector: 'app-answer-sheet',
  imports: [ReactiveFormsModule, TranslatePipe],
  templateUrl: './answer-sheet.html',
})
export class AnswerSheet {
  private readonly categoryApi = inject(CategoryApi);

  readonly submitted      = input(false);
  readonly letter         = input.required<string>();
  readonly submitAnswers  = output<Record<string, string>>();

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

    effect(() => {
      if (this.submitted()) this.form.disable();
      else this.form.enable();
    });
  }

  values(): Record<string, string> {
    return this.form.getRawValue();
  }

  protected submit() {
    this.submitAnswers.emit(this.values());
  }

}
