# A belépés útja a kódban – lépésről lépésre

Egy kérés útja a gombnyomástól a válaszig, valódi fájl- és metódusnevekkel.
(Folytatás később: 5. lépés – felhasználó, token, cookie; 6. lépés – a következő kérések a Guarddal.)

## Hasonlat: irodaház
| Fogalom | Az irodaházban |
|---|---|
| Modul (`*.module.ts`) | egy osztály az épületben: mit használ, mit ad ki |
| Controller | recepció: fogadja a kérést, továbbadja |
| DTO | a kitöltendő űrlap – a recepció ellenőrzi |
| Service | ügyintéző: ő végzi a munkát (DB, szabályok) |
| Entity | egy adatbázistábla leírása |
| Guard | biztonsági őr: minden kérésnél megnézi a belépőkártyát |
| Decorator (`@…`) | matrica: jelzés a NestJS-nek |

## 1. A kliensen: gombnyomástól a kérésig
`login.html` (gomb) → `Login.requestCode()` (`pages/login/login.ts`) → `Auth.requestOtp(email)` (`services/auth.ts`) → `http.post('/api/auth/otp/request', { email })` → `.subscribe()`-ra indul → dev proxy (`proxy.conf.json`) → `localhost:3100`.
- Csak az osztályt importáljuk (`Auth`); az `inject(Auth)` adja a példányt, a metódusok vele jönnek.
- A kliens csak az e-mailt küldi. A kód **nem** jön vissza (`204`) – különben bárki belépne bármelyik címmel.

## 2. A szerveren: a controllerig
1. `main.ts`: `cookieParser()`, `setGlobalPrefix('api')` → `auth/otp/request`
2. Útválasztás: `@Controller('auth')` + `@Post('otp/request')` → `AuthController.requestOtp()`
3. `JwtAuthGuard.canActivate()` (`APP_GUARD`): `http` → `@Public()` van → átenged
4. `ValidationPipe` + `RequestOtpDto`: `@Transform` (trim + kisbetű), `@IsEmail`, `@MaxLength` → hibánál `400 VALIDATION_FAILED`, a metódus le sem fut
5. `requestOtp(dto)` → `this.otpService.request(dto.email)` (a recepció nem dolgozik, továbbad)

## 3. `OtpService.request(email)` (`auth/otp.service.ts`)
- DI: `otpRepo` (`otp_codes` tábla), `mailer`, `config`
- `randomInt(0, 1_000_000)` → 6 jegyű kód (biztonságos véletlen)
- `otpRepo.save({ email, codeHash: hash(code), expiresAt: +10 perc })` – a kód helyett a lenyomata
- `mailer.sendOtp(email, code)` – az `OtpService` csak az absztrakt `Mailer`-t ismeri; a `mail.module.ts`: `{ provide: Mailer, useClass: ConsoleMailer }` → terminálba ír. Élesben csak ez az egy sor változik.
- `hash()`: HMAC-SHA256 az `OTP_SECRET`-tel
- Vissza: `204` → a kliensen `step.set('code')`

## 4. A második kérés: `OtpService.verify(email, code)`
Kliens: `Login.verify()` → `Auth.verifyOtp()` → `POST /api/auth/otp/verify` → ugyanazok az állomások → `AuthController.verifyOtp()` → `otpService.verify(...)`
- `findOne({ where: { email }, order: { createdAt: 'DESC' } })` – a legutóbbi kód
- Ellenőrzések sorban: nincs / felhasznált → `OTP_INVALID`; lejárt → `OTP_EXPIRED`; ≥ 5 próba → `OTP_TOO_MANY_ATTEMPTS`; rossz kód → `attempts + 1`, `OTP_INVALID`
- `matches()`: lenyomat-összevetés `timingSafeEqual`-lel (a válaszidő nem árul el semmit)
- Siker: `consumedAt = most` → a kód nem használható újra
- Hibák útja: `throw` → `AllExceptionsFilter` → `{ statusCode: 401, code: 'OTP_INVALID' }` → kliens `fail()` → `errorCode` → `hu.json` szöveg
