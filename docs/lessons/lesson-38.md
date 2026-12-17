# Lecke 38 – Korlátok (szoba, AI, kérések)

## Miért kell ez?
Egy nyilvános oldalon egy robot szobák millióit gyárthatja, teleírhatja kitalált szavakkal (AI-költség), vagy elárasztja a belépési kód kérését (e-mail, feketelista). Az OpenAI-tartalékot elhalasztottuk: Gemini-kiesésnél a gépi pontozás marad, a host dönt; ha élesben gyakori a `503`, akkor csináljuk meg.

## Env változók (`env.validation.ts`, `.env.example`)
```ts
MAX_ROOMS_PER_USER: Joi.number().integer().min(1).default(5),
AI_DAILY_LIMIT: Joi.number().integer().min(0).default(500),   // 0 = AI kikapcsolva
```
⚠️ A `.env`-be csak `NÉV=érték` sor való. Egy `NÉV: Joi…` sort az olvasó elfogad, és a kettőspont utáni **szöveg** lesz az érték → `count >= "Joi…"` mindig hamis → a korlát nem működött. A `.env` változását a `--watch` nem veszi észre: **újraindítás**.

## 1. Szobakorlát – `rooms.service.ts`
```ts
const max   = this.config.get<number>('MAX_ROOMS_PER_USER', 5);
const count = await this.roomsRepo.countBy({ hostId });
if (count >= max) throw new ForbiddenException({ code: 'ROOM_LIMIT_REACHED' });   // a tranzakció előtt
```

## 2. Napi AI-korlát – `ai.service.ts`
Nem kell új tábla: az `answer_checks` mai sorai = ma ellenőrzött válaszok (a költség a válaszok számával arányos).
```ts
if (await this.limitReached(missing.length)) return verdicts;     // az askGemini előtt
…
const today = new Date(); today.setHours(0, 0, 0, 0);
const used  = await this.checksRepo.countBy({ createdAt: MoreThanOrEqual(today) });
```

## 3. Kéréskorlát – `@nestjs/throttler`
- `common/guards/http-throttler.guard.ts`: `extends ThrottlerGuard`, `override canActivate` → nem-HTTP (WebSocket) kérést átenged (mint a `JwtAuthGuard`).
- `app.module.ts`: `ThrottlerModule.forRoot([{ ttl: 60_000, limit: 120 }])` + `{ provide: APP_GUARD, useClass: HttpThrottlerGuard }` – IP-címenként percenként 120.
- `auth.controller.ts`: `@Throttle({ default: { limit: 5, ttl: 600_000 } })` az `otp/request`-en (e-mail), `limit: 10` az `otp/verify`-on (kódpróbálgatás ellen).
- `429` → az `AllExceptionsFilter` már `TOO_MANY_REQUESTS`-t küld; `hu.json`.
- A számláló memóriában van: szerver-újraindítás nullázza. **Deploynál:** `trust proxy` (Railway proxy mögött a valódi IP).

## Próba ✓
6. szoba → `ROOM_LIMIT_REACHED → 403`; `AI_DAILY_LIMIT=1` → `Napi AI-korlát elérve (26/1)`; 6. kódkérés → `TOO_MANY_REQUESTS → 429`. Közben egy `Gemini HTTP 503` (Google túlterhelés) – a játék ment tovább.
