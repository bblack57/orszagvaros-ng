//  client/src/app/pages/home/home.ts
import { Component, inject, signal }  from '@angular/core';
import { TranslatePipe }              from '@ngx-translate/core';
import { toSignal }                   from '@angular/core/rxjs-interop';
import { CategoryApi }                from '@/app/services/category-api';
import { LetterApi }                  from '@/app/services/letter-api';
@Component({
  selector: 'app-home',
  imports: [TranslatePipe],
  templateUrl: './home.html',
})
export class Home {
  private readonly categoryApi  = inject(CategoryApi);
  private readonly letterApi    = inject(LetterApi);
  protected readonly categories = toSignal(this.categoryApi.getAll(), { initialValue: [] });
  protected readonly letter     = signal<string | null>(null);

  protected draw() {
    this.letterApi.draw().subscribe((res) => this.letter.set(res.key));
  }

}
