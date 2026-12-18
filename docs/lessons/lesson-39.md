# Lecke 39 – Korábbi válaszaim + a host ellenőrzése modalban

## Miért kell ez?
Papíron a korábbi válaszok megmaradtak – itt eddig csak az utolsó forduló látszott. Minden játékos az utolsó 20 saját válaszsorát látja (név nélkül, mert csak az övé), görgethetően. A host az ellenőrzést egy modalban végzi mindenki válaszával, így az oldala nem telik meg.

**Béla feltevése:** „csak a klienst kell módosítani” – nem: a `results()` csak az utolsó fordulót adja, a korábbiakhoz új végpont kellett.

## Szerver
```ts
// rounds.service.ts – saját válaszaim, ebben a szobában, a lezárt fordulókból
const rows = await this.answersRepo.find({
  where: { userId, round: { roomId: room.id, status: RoundStatus.Finished } },  // szűrés a kapcsolt táblára
  relations: { round: true },
  order: { round: { number: 'DESC' } },
  take: 20,
});
// AI-döntések EGY lekérdezéssel: a kulcs (kategória|válasz) nem függ a betűtől
const candidates = rows.flatMap((a) => this.scoringService.candidates(a.round.letter ?? '', room.language, [a]));
const ai = await this.aiService.check(room.language, candidates, false);
→ { roundId, number, letter, answers, scores, total, overrides, aiRejected }

// rounds.controller.ts
@Get('history')
```

## Kliens
- `round-api.ts`: `HistoryItem` (`// egyezzen:`), `history()`
- `round-results.ts`: kiemelt, exportált függvények – `ScoredRow = Pick<RoundResult, …>` (szerkezeti típus: a `HistoryItem` is megfelel), `isAiRejected`, `isRejected`, `scoreClass` – egy helyen a színezés
- `components/answer-history`: `items` input; `protected readonly cellClass = scoreClass` (a sablon csak az osztály tagjait látja); első oszlop: `6. A` (sorszám + betű); fejléc `sticky-top`; `.history-scroll { max-height: 200px }` + `overflow-auto` (100px-ben csak a fejléc + 1 sor férne el)
- `room.ts`: `history` signal, `loadHistory()` – az `effect`-ben, `round:rescored`-nál és lezárt forduló `round:progress`-énél; `scoreModal` (`viewChild`, `effect` a `canScore()`-ra, `size: 'xl'`, `scrollable`, `backdrop: 'static'`, `keyboard: false`); `AnswerHistory` az `imports`-ba (kimaradt → NG8002)
- `room.html`: az oldalon `<app-answer-history>` mindenkinek; `#scoreModal`: `<app-round-results>` + „Pontozás lezárása”
- `hu.json`: `history.title`, `history.letter`, `round.scoringTitle`

## Mellékszál: curl `401`, pedig a böngészőben be voltam jelentkezve
A böngésző és a curl két külön „ügyfél”: a böngészős belépés a böngésző sütitárolójába tesz kulcsot, a curl csak a `-b` fájlból olvas. A `/tmp`-t a macOS éjjel takarítja (a 3 napnál régebben nem használt fájlokat) → a sütifájlok helye `server/.cookies/` (gitignore), belépés: `bash scripts/login.sh <email> [.cookies/yoda.txt]`.

## Próba ✓
A host modalban jelöl és lezár; Yoda csak a saját előzményeit látja, a jelölés nála is frissül. Először az AI nem ellenőrzött: bent maradt az `AI_DAILY_LIMIT=1` → törlés + újraindítás.
