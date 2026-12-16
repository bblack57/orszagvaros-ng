import { TranslatePipe }  from '@ngx-translate/core';
import { Component, effect, inject, input, signal } from '@angular/core';
import { RoundStatus }    from '@/app/services/round-api';
import { LetterApi }      from '@/app/services/letter-api';

@Component({
  selector: 'app-letter-card',
  imports: [TranslatePipe],
  templateUrl: './letter-card.html',
})
export class LetterCard {
  private readonly letterApi = inject(LetterApi);

  readonly status = input<RoundStatus | null>(null);
  readonly letter = input<string | null>(null);

  private readonly letters = signal<string[]>([]);
  protected readonly shown = signal('?');

  constructor() {
    this.letterApi.getAll().subscribe((letters) => this.letters.set(letters));

    effect((onCleanup) => {
      const letters = this.letters();

      if (this.status() === 'spinning' && letters.length) {
        const timer = setInterval(() => {
          this.shown.set(letters[Math.floor(Math.random() * letters.length)]);
        }, 80);
        onCleanup(() => clearInterval(timer));
      } else {
        this.shown.set(this.letter() ?? '?');
      }
    });
  }

}
