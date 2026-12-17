# Lecke 36 – A host érvénytelenít, pontozás lezárása

## Miért kell ez?
A gép csak a kezdőbetűt ellenőrzi („litvániaL”, „Gyxyz” is pontot ér). A host kiszűri az ilyeneket – az AI-ellenőrzés után ő bírálja felül az AI-t.

## Menet
1. A forduló lezárul → automatikus pontozás (35.).
2. A host egy cellára kattint → érvénytelen (piros); újra kattint → visszavonva. Minden jelölés után újrapontozás; az érvénytelen válasz az egyezésből is kiesik (Yoda „ló”-ja érvénytelen → Béla „Ló”-ja egyedi lesz: 0,5 → 1).
3. „Pontozás lezárása” → végleges, a hostnál is csak a saját sora marad.
4. Pörgetni csak a lezárás után lehet (`SCORING_NOT_CLOSED`).

## Adatmodell + migráció
- `round_answers.overrides` (jsonb, `{}`): kategóriánként `false` = érvénytelen (később `true` = az AI elutasítását a host elfogadja)
- `rounds.scored_at` (timestamptz, null = nyitott pontozás)
- A migrációba kézzel: `UPDATE "rounds" SET "scored_at" = "ended_at" WHERE "status" = 'finished'` – különben a régi szobákban beragadna a pörgetés.

## Szerver
```ts
// scoring.service.ts – a host döntése előbb van, mint a gépi szabály
private accepted(row, c, letter, language) {
  const value = row.answers[c] ?? '';
  if (!value.trim()) return false;                       // üres sosem jó
  return row.overrides?.[c] ?? this.isValid(value, letter, language);   // ?? : a false is döntés
}

// rounds.service.ts
private async scoringRound(code, userId)   // host? lezárt forduló? nyitott pontozás? → NO_OPEN_SCORING
async setVerdict(code, userId, targetId, category, valid: boolean | null) {
  … const overrides = { ...answer.overrides };            // másolat
  if (valid === null) delete overrides[category]; else overrides[category] = valid;
  await this.answersRepo.update(…, { overrides }); await this.scoreRound(round);
}
async closeScoring(code, userId) { … round.scoredAt = new Date(); return this.roundsRepo.save(round); }
// spin(): existsBy({ status: Finished, scoredAt: IsNull() }) → SCORING_NOT_CLOSED
// results(): host && !round.scoredAt → mindenki; + overrides a válaszban

// dto/set-verdict.dto.ts
import { CATEGORIES, type Category } from '@/categories/categories.service';   // type: csak típus
@IsIn(CATEGORIES) category: Category;
@ValidateIf((_, value) => value !== null) @IsBoolean() valid: boolean | null;

// rounds.controller.ts
@Patch('current/answers/:userId') @HttpCode(204)  → setVerdict → 'round:rescored'
@Post('current/close') @HttpCode(200)             → closeScoring → 'round:scored' (round + scoredAt)
// toDto: + scoredAt
```

## Kliens
- `round-api.ts`: `Round.scoredAt: string | null` (JSON-ban szöveg), `RoundResult.overrides`, `setVerdict()` (`http.patch`), `closeScoring()`
- `round-results`: `editable` input, `verdict` output (`Verdict` interface), `rejected()`, `toggle()` (üres cellára nem), `cellClass()`: 1 → `text-bg-success`, 0,5 → `text-bg-info`, 0 → `text-bg-secondary`, érvénytelen → `text-bg-danger` (Béla ötlete az áthúzás helyett); `[attr.role]="editable() ? 'button' : null"` → kéz-kurzor; statikus `class` + `[class]` összefésülődik
- `room.ts`: `canScore` (host + finished + !scoredAt), `setVerdict()`, `closeScoring()`, `round:rescored` → `loadResults()`, `round:scored` → `round.set()` (az `effect` újratölt)
- `room.html`: Pörgetés tiltva nyitott pontozásnál; „Pontozás lezárása” az eredménylista alatt
- `hu.json`: `round.closeScoring`, `SCORING_NOT_CLOSED`, `NO_OPEN_SCORING`, `ANSWER_NOT_FOUND`

## Próba ✓
curl: PATCH → 204, Yoda „ló” 0, Béla „Ló” 1; böngészőben jelölés/visszavonás mindkét oldalon, tiltott pörgetés, lezárás után a host csak magát látja.
