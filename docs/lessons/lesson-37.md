# Lecke 37 – AI-ellenőrzés (Gemini)

## Miért kell ez?
A gép csak a kezdőbetűt nézi; a host kézi szűrése lassú. Az AI eldönti, hogy a válasz létező, helyesen leírt, a kategóriába illő szó-e; a host felülbírálhat.

## Menet
1. Forduló lezárása → azonnali pontozás (a gyorsítótárban már ismert AI-döntésekkel).
2. Háttérben: a gépileg elfogadott, még ismeretlen válaszok **egy kérésben** a Gemininek → mentés az `answer_checks` táblába → újrapontozás → `round:rescored`.
3. A kliensen az AI által elutasított cella piros, „· AI” jelöléssel; a host kattintása elfogadja (`overrides: true`), újabb kattintás visszavonja.
4. Hiba / nincs kulcs / 15 s időtúllépés → nincs AI-döntés, a gépi pontozás marad, a host dönt (nem fogad el vakon mindent, és nem ragad be).

**Sorrend a pontozásban:** host döntése → gépi szabály (rossz betű = 0) → AI döntése → elfogadva.

## Előkészítés
- Kulcs: aistudio.google.com/apikey → `server/.env`: `GEMINI_API_KEY=…`, `GEMINI_MODEL=gemini-3.5-flash-lite` (env-ben, mert a modellek gyakran cserélődnek); `.env.example`-be érték nélkül.
- `env.validation.ts`: `GEMINI_API_KEY: Joi.string().allow('').optional()` – kulcs nélkül is fut a játék.
- Próba kód nélkül: `bash scripts/test-gemini.sh` (a `.env`-ből olvassa a kulcsot; hosszú többsoros parancs beillesztése helyett szkript).
- A válasz: `candidates[0].content.parts[0].text` → szövegben JSON → `JSON.parse`; a `responseJsonSchema` miatt pontosan `[{ id, valid }]`; `usageMetadata` = tokenek.

## Szerver
- `ai/answer-check.entity.ts`: összetett PK (`language`, `category`, `answer` – normalizált), `valid`, `source`; `import type` a típusokhoz (dekorált mezők).
- `ai/ai.service.ts`: `check(language, items, askAi = true)` → ismétlések kiszűrése → gyorsítótár (`findBy` + `In`) → hiányzók a Gemininek (`fetch`, `AbortSignal.timeout`) → `upsert`; `askAi = false`: csak gyorsítótár. `Logger` a hibákhoz.
- `ai/ai.module.ts`: `TypeOrmModule.forFeature([AnswerCheck])`, `exports: [AiService]` → `RoundsModule` `imports`.
- `scoring.service.ts`: `score(…, ai)`, `accepted()` (host → szabály → AI), `candidates()` (mit kérdezzünk), `rejectedByAi()`.
- `rounds.service.ts`: `scoreRound()` mindig a gyorsítótárból olvassa az AI-döntéseket (különben a host kattintása után elvesznének); `checkWithAi()` + `startAiCheck()` (`.catch` – elkapatlan Promise-hiba leállítaná a szervert); a `finishRound()` és a késve beérkező válasz után; `results()` + `aiRejected`.
- `rooms.service.ts` `getDetails()`: + `language`.

## Kliens
- `RoundResult.aiRejected: string[]`
- `round-results.ts`: `aiRejected()` (az AI elutasította és a host nem döntött), `rejected()`, `toggle()`: host döntött → `null`; AI elutasította → `true`; egyébként → `false`
- `round-results.html`: `· AI` a pont mellett

## Modulok – Béla kérdése
Modult csak modulba importálunk (`@Module({ imports })`); a service/controller a konstruktorban kéri, amit használ (DI). A fájl tetején lévő TS `import` csak a nevet teszi ismertté.

## Próba ✓
Kitalált szó → 1–3 s múlva piros „· AI” mindkét böngészőben; host elfogadja / visszavonja; nincs hiba a konzolon.
