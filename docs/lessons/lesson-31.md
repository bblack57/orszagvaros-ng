# Lecke 31 – Játékfelület a kliensen

## Miért kell ez?
A szerver már tud pörgetni és betűt sorsolni; most a lobbyba kerülnek a gombok, a pörgő betűkártya és a 7 mező.

## 1. rész – a kör a felületen

### Szerver
```ts
// server/src/rounds/rounds.service.ts – mindenki olvashatja (csak tagság-ellenőrzés)
async current(code: string, userId: string): Promise<Round | null> {
  const room = await this.roomsService.getForMember(code.toUpperCase(), userId);
  return this.roundsRepo.findOne({ where: { roomId: room.id }, order: { number: 'DESC' } });
}
// server/src/rounds/rounds.controller.ts
@Get('current')
async current(@CurrentUserId() userId: string, @Param('code') code: string) {
  const round = await this.roundsService.current(code, userId);
  return round ? this.toDto(round) : null;
}
```

### Kliens – `client/src/app/services/round-api.ts`
```ts
// egyezzen: server/src/rounds/round.entity.ts (RoundStatus)
export type RoundStatus = 'spinning' | 'playing' | 'finished';
export interface Round { id: string; number: number; spinnerId: string; letter: string | null; status: RoundStatus; }

@Service()                                   // Angular 22: = @Injectable({ providedIn: 'root' })
export class RoundApi {
  private readonly http = inject(HttpClient);
  current(code: string) { return this.http.get<Round | null>(`/api/rooms/${code}/rounds/current`); }
  spin(code: string)    { return this.http.post<Round>(`/api/rooms/${code}/rounds`, {}); }
  stop(code: string)    { return this.http.post<Round>(`/api/rooms/${code}/rounds/current/stop`, {}); }
}
```

### Kliens – `client/src/app/pages/room/room.ts`
```ts
protected readonly round       = signal<Round | null>(null);
protected readonly actionError = signal<string | null>(null);     // a lobby megmarad hibánál
protected readonly myId        = computed(() => this.auth.user()?.id);

// ugyanaz a szabály, mint a szerveren – csak megjelenítés, a döntés a szerveré
protected readonly nextSpinnerId = computed(() => {
  const room = this.room();
  if (!room?.onlineIds) return null;
  const ids = room.members.map((m) => m.id);
  const last = this.round();
  const start = last ? ids.indexOf(last.spinnerId) + 1 : 0;
  for (let i = 0; i < ids.length; i++) {
    const id = ids[(start + i) % ids.length];
    if (room.onlineIds.includes(id)) return id;
  }
  return null;
});
protected readonly isMyTurn = computed(() => this.nextSpinnerId() === this.auth.user()?.id);

protected spin() {                     // nincs next: a WebSocket frissít mindenkit
  this.actionError.set(null);
  this.roundApi.spin(this.code()).subscribe({
    error: (err: HttpErrorResponse) => this.actionError.set(err.error?.code ?? 'INTERNAL_ERROR'),
  });
}
// stop() ugyanígy

// ngOnInit – az unsubscribers.push(...) bővítése
this.realtime.on<Round>('round:spinning', (round) => this.round.set(round)),
this.realtime.on<Round>('round:started', (round) => this.round.set(round)),
this.realtime.on('connect', () => {                 // újrakapcsolódás: újra be + lemaradt állapot
  this.realtime.emit('room:enter', this.code());
  this.roundApi.current(this.code()).subscribe((round) => this.round.set(round));
}),
// … és a végén: this.roundApi.current(this.code()).subscribe((round) => this.round.set(round));
```

### Sablon – `@switch`
```html
@switch (round()?.status) {
  @case ('spinning') { …Pörögnek a betűk… @if (round()?.spinnerId === myId()) { Stop gomb } }
  @case ('playing')  { {{ 'round.playing' | translate: { number: round()?.number } }} }
  @default           { @if (isMyTurn()) { Pörgetés gomb } @else { Várakozás… } }
}
```

## 2. rész – betűkártya és válaszlap

### `client/src/app/components/letter-card/letter-card.ts`
```ts
readonly status = input<RoundStatus | null>(null);   // a lobby adja át (React: props)
readonly letter = input<string | null>(null);
private readonly letters = signal<string[]>([]);     // GET /api/letters (LetterApi.getAll)
protected readonly shown = signal('?');

constructor() {
  this.letterApi.getAll().subscribe((letters) => this.letters.set(letters));
  effect((onCleanup) => {                            // a benne olvasott signalok változására fut
    const letters = this.letters();
    if (this.status() === 'spinning' && letters.length) {
      const timer = setInterval(() => this.shown.set(letters[Math.floor(Math.random() * letters.length)]), 80);
      onCleanup(() => clearInterval(timer));         // különben a Stop után is pörögne
    } else {
      this.shown.set(this.letter() ?? '?');
    }
  });
}
```
```html
<div class="card h-100 text-center">
  <div class="card-header">{{ 'round.currentLetter' | translate }}</div>
  <div class="card-body d-flex align-items-center justify-content-center">
    <span class="display-1">{{ shown() }}</span>
  </div>
</div>
```

### `client/src/app/components/answer-sheet/answer-sheet.ts`
```ts
readonly letter = input.required<string>();
protected readonly categories = signal<string[]>([]);              // GET /api/categories
protected readonly form = new FormRecord<FormControl<string>>({});  // mezők futás közben

constructor() {
  this.categoryApi.getAll().subscribe((categories) => {
    for (const c of categories) this.form.addControl(c, new FormControl('', { nonNullable: true }));
    this.categories.set(categories);
  });
  effect(() => {
    const letter = this.letter();
    const start  = letter[0] + letter.slice(1).toLowerCase();       // CS → Cs
    for (const c of this.categories()) this.form.controls[c].setValue(start);
  });
}
```
```html
<form [formGroup]="form" class="row g-3">
  @for (c of categories(); track c) {
    <div class="col-md-6 col-lg-4">
      <label class="form-label small" [for]="'answer-' + c">{{ 'categories.' + c | translate }}</label>
      <input type="text" class="form-control form-control-sm" [id]="'answer-' + c" [formControlName]="c" autocomplete="off" />
    </div>
  }
</form>
```

### Beillesztés – `room.ts` / `room.html`
```ts
imports: [TranslatePipe, LetterCard, AnswerSheet],   // a fájl-import mellé ez is kell (NG8002)
```
```html
<div class="row g-3 mb-3">
  <div class="col-md-8"> …a kör kártyája (h-100)… </div>
  <div class="col-md-4">
    <app-letter-card [status]="round()?.status ?? null" [letter]="round()?.letter ?? null" />
  </div>
</div>
@if (round()?.status === 'playing' && round()?.letter; as letter) {
  <div class="mb-3"><app-answer-sheet [letter]="letter" /></div>
}
```

## Próba
Béla és Yoda: Pörgetés → mindkettőnél pörög a kártya → Stop → ugyanazon a betűn áll meg → megjelenik a 7 mező, előtöltve ✓
Csak a szerver újraindítva → frissítés nélkül pörgetés ✓
