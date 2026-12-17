# Lecke 35 – Automatikus pontozás és eredménylista

## Miért kell ez?
Egy forduló eddig csak lezárult, pont nem járt érte. Most a szerver a lezáráskor pontoz, és a kitöltőlap helyén megjelenik az eredmény.

**Elnevezés:** *forduló* = egy pörgetés (kódban `round`), *kör* = amíg mindenki egyszer pörgetett (hosttól hostig). A felületen a „kör” szót „forduló”-ra cseréltük.
**Fájlnevek:** `rooms` = szoba (társaság, kód, tagok) · `rounds` = forduló (pörgetés, betű, válaszok). A `RoundsService` kérdez a `RoomsService`-től, fordítva soha.

## Szabályok (`ScoringService`)
- üres / csak a betű / nem a betűvel kezdődik → **0**; magyarul a kettős betű szabály: „C”-re a „Cs…” nem jó
- ugyanaz a válasz több játékosnál (kisbetűsítve, szóközök rendezve) → **0,5**
- egyedi jó válasz → **1**

## Adatmodell + migráció
- `rooms.language` (`'hu' | 'en'`, alapértelmezés `'hu'`)
- `round_answers.scores` (jsonb, kategóriánkénti pont), `round_answers.total` (real)

## Szerver
```ts
// server/src/rounds/scoring.service.ts – tiszta logika, nincs adatbázis
score(letter, language, rows): ScoringResult[]   // 1. menet: számolás, 2. menet: pontok

// server/src/rounds/rounds.service.ts
private async finishRound(round) { … const saved = await this.roundsRepo.save(round); await this.scoreRound(saved); return saved; }

async scoreRound(round: Round) {
  const room    = await this.roomsService.getById(round.roomId);     // getById: belső, jogosultság nélkül
  const answers = await this.answersRepo.findBy({ roundId: round.id });
  const results = this.scoringService.score(round.letter ?? '', room.language, answers);
  for (const r of results)
    await this.answersRepo.update({ roundId: round.id, userId: r.userId }, { scores: r.scores, total: r.total });
}

// submit(): a host lezárása után érkező (automatikus) beküldés → újrapontozás
if (round.status === RoundStatus.Finished && !finished)   // !finished: különben kétszer pontozna
  await this.scoreRound(round);

// results(): a legutóbbi lezárt forduló; host: mindenki, többiek: csak a saját soruk
where: room.hostId === userId ? { roundId: round.id } : { roundId: round.id, userId },
relations: { user: true }, order: { total: 'DESC' },

// rounds.controller.ts
@Get('current/results')
results(@CurrentUserId() userId: string, @Param('code') code: string) {
  return this.roundsService.results(code, userId);       // nincs async: a Promise-t a Nest megvárja
}
```
**Miért a szerveren szűrünk?** Amit a kliens csak elrejt, az a Network fülön látszik.

## Kliens
- `round-api.ts`: `RoundResult` (`// egyezzen:`), `results(code)`
- `components/round-results`: `results` (input.required), `myId`; a kategóriák a `CategoryApi`-ból (a sorrend miatt)
- `round-results.html`: egy `list-group`, az első `li` a fejléc, a többit a `@for` pörgeti; minden `li`-ben `.result-grid` (`8rem repeat(7, 1fr) 5rem`, `min-width: 48rem`), a `card-body` `overflow-auto` → telefonon görgethető
- `room.ts`: `results` signal, `loadResults()`; `effect`: `finished` → betölt, egyébként üres; `round:progress`-nél lezárt fordulóban újratölt (késve beérkező válaszok)
- `room.html`: `@if (results().length)` → `<app-round-results>`
- `realtime.ts`: `io({ transports: ['websocket'], reconnectionDelayMax: 10000 })` → kevesebb proxy-hibasor, ha a szerver áll

## Próba
Győr–Győr → 0,5 + 0,5 · egyedi név → 1 · csak „Gy” → 0 · üres → 0 ✓; a host lezárása után Yoda válaszai is pontozva ✓; a host mindenkit lát, Yoda csak magát ✓
