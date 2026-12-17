# Lecke 33 – Beküldés és a kör lezárása

## Miért kell ez?
A kör eddig `playing` állapotban maradt. A „Kész vagyok” elmenti a válaszokat (a 7. fázisban ebből pontozunk), és a kör lezárul: ha mindenki (aki bent van) beküldte, vagy ha a host lezárja.

## Szerver
```ts
// server/src/rounds/dto/submit-answers.dto.ts – a formát a DTO, a tartalmat a service ellenőrzi
export class SubmitAnswersDto {
  @IsObject()
  answers: Record<string, unknown>;
}
```
```ts
// server/src/rounds/rounds.service.ts
@InjectRepository(RoundAnswer) private readonly answersRepo: Repository<RoundAnswer>,   // konstruktor

// „ne bízz a kliensben”: csak a 7 kategória, csak szöveg, trim, max. 50
private cleanAnswers(raw: Record<string, unknown>): Partial<Record<Category, string>> {
  const result: Partial<Record<Category, string>> = {};
  for (const c of CATEGORIES) {
    const value = raw[c];
    if (typeof value === 'string') result[c] = value.trim().slice(0, 50);
  }
  return result;
}

private async finishRound(round: Round): Promise<Round> {    // két helyről hívjuk
  round.status = RoundStatus.Finished;
  round.endedAt = new Date();
  await this.roomsService.setStatus(round.roomId, RoomStatus.Lobby);
  return this.roundsRepo.save(round);
}

async submit(code: string, userId: string, raw: Record<string, unknown>) {
  const room  = await this.roomsService.getForMember(code.toUpperCase(), userId);
  const round = await this.roundsRepo.findOne({ where: { roomId: room.id }, order: { number: 'DESC' } });
  if (!round || round.status === RoundStatus.Spinning)                  // playing VAGY finished (késői beküldés)
    throw new ConflictException({ code: 'NO_ACTIVE_ROUND' });
  if (await this.answersRepo.existsBy({ roundId: round.id, userId }))
    throw new ConflictException({ code: 'ALREADY_SUBMITTED' });

  await this.answersRepo.save({ roundId: round.id, userId, answers: this.cleanAnswers(raw) });
  const answers      = await this.answersRepo.find({ where: { roundId: round.id }, select: { userId: true } });
  const submittedIds = answers.map((a) => a.userId);

  let finished = false;                                                 // EZ a beküldés zárta le?
  if (round.status === RoundStatus.Playing) {
    const onlineIds = await this.roomsGateway.onlineIds(room.code);
    if (onlineIds.every((id) => submittedIds.includes(id))) { await this.finishRound(round); finished = true; }
  }
  return { round, submittedIds, finished };
}

async finish(code: string, userId: string): Promise<Round> {          // csak a host
  const room = await this.roomsService.getForMember(code.toUpperCase(), userId);
  if (room.hostId !== userId) throw new ForbiddenException({ code: 'ROOM_HOST_ONLY' });
  const round = await this.roundsRepo.findOneBy({ roomId: room.id, status: RoundStatus.Playing });
  if (!round) throw new ConflictException({ code: 'NO_ACTIVE_ROUND' });
  return this.finishRound(round);
}
```
```ts
// server/src/rounds/rounds.controller.ts
@Post('current/answers') @HttpCode(200)
async submit(@CurrentUserId() userId: string, @Param('code') code: string, @Body() dto: SubmitAnswersDto) {
  const roomCode = code.toUpperCase();
  const { round, submittedIds, finished } = await this.roundsService.submit(code, userId, dto.answers);  // destrukturálás
  this.roomsGateway.emitToRoom(roomCode, 'round:progress', { submittedIds });
  if (finished) {
    this.roomsGateway.emitToRoom(roomCode, 'round:finished', this.toDto(round));
    await this.roomsGateway.notifyUpdated(roomCode);                  // a szoba lobby lett
  }
  return { submittedIds };
}

@Post('current/finish') @HttpCode(200)
async finish(...) { … 'round:finished' + notifyUpdated … }
```

## Kliens
```ts
// round-api.ts
submit(code: string, answers: Record<string, string>) { return this.http.post<{ submittedIds: string[] }>(`…/rounds/current/answers`, { answers }); }
finish(code: string) { return this.http.post<Round>(`…/rounds/current/finish`, {}); }

// answer-sheet.ts – output(): a komponens „szól” a szülőnek (React: onSubmit prop)
readonly submitted     = input(false);
readonly submitAnswers = output<Record<string, string>>();
values(): Record<string, string> { return this.form.getRawValue(); }   // a letiltott mezőket is
protected submit() { this.submitAnswers.emit(this.values()); }
effect(() => { if (this.submitted()) this.form.disable(); else this.form.enable(); });

// room.ts
protected readonly submittedIds = signal<string[]>([]);
protected readonly hasSubmitted = computed(() => this.submittedIds().includes(this.myId() ?? ''));
private readonly answerSheet    = viewChild(AnswerSheet);              // típus alapján
// round:started → submittedIds.set([]); round:progress → submittedIds.set(...)
this.realtime.on<Round>('round:finished', (round) => {
  if (!this.hasSubmitted()) {                                          // előbb beküldjük, amit beírt…
    const values = this.answerSheet()?.values();
    if (values) this.submit(values);
  }
  this.round.set(round);                                               // …csak utána tűnik el a válaszlap
}),
```
```html
<!-- room.html -->
<app-answer-sheet [letter]="letter" [submitted]="hasSubmitted()" (submitAnswers)="submit($event)" />
<!-- (…) = output, $event = a kibocsátott adat; pipa a beküldőknél; „Beküldve… (1/2)”; host: „Kör lezárása” -->
```

## Próba
Mindketten beküldik → a kör lezárul, a szoba lobby, a következő pörgethet ✓ · Yoda beír, nem küldi be, a host lezárja → Yoda válaszai is a `round_answers`-ben ✓
