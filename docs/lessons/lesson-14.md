# Lecke 14 – OTP (3. rész): a kód ellenőrzése

```
POST /api/auth/otp/verify { email, code }
  → legutóbbi kód az e-mailhez
  → felhasznált / nincs   → 401 OTP_INVALID
  → lejárt                → 401 OTP_EXPIRED
  → ≥ 5 hibás próba       → 401 OTP_TOO_MANY_ATTEMPTS
  → hibás                 → attempts + 1, 401 OTP_INVALID
  → jó                    → consumedAt = most → felhasználó (vagy új) → 200 { id, email, username }
```

## UsersService
```ts
async findOrCreateByEmail(email: string): Promise<User> {
  const existing = await this.usersRepo.findOneBy({ email });
  if (existing) return existing;
  return this.usersRepo.save({ email });
}
```
`UsersModule`: `exports: [UsersService]` → az `AuthModule` `imports`-ában: `UsersModule`.

## OtpService.verify
```ts
const otp = await this.otpRepo.findOne({
  where: { email },                 // MINDIG a legutóbbi (nem csak a fel nem használtak!)
  order: { createdAt: 'DESC' },
});
if (!otp || otp.consumedAt) throw new UnauthorizedException({ code: 'OTP_INVALID' });
if (otp.expiresAt < new Date()) throw new UnauthorizedException({ code: 'OTP_EXPIRED' });
if (otp.attempts >= MAX_ATTEMPTS) throw new UnauthorizedException({ code: 'OTP_TOO_MANY_ATTEMPTS' });
if (!this.matches(code, otp.codeHash)) {
  await this.otpRepo.increment({ id: otp.id }, 'attempts', 1);
  throw new UnauthorizedException({ code: 'OTP_INVALID' });
}
await this.otpRepo.update(otp.id, { consumedAt: new Date() });
```
⚠️ Ha csak a fel nem használt kódok közül keresnénk, egy **régebbi, még érvényes** kóddal is be lehetne lépni.

```ts
private matches(code: string, storedHash: string): boolean {
  const a = Buffer.from(this.hash(code), 'hex');
  const b = Buffer.from(storedHash, 'hex');
  return a.length === b.length && timingSafeEqual(a, b);   // nem ===
}
```

## DTO + végpont
```ts
@Matches(/^\d{6}$/) code: string;      // pontosan 6 számjegy

@Post('otp/verify')
@HttpCode(200)
async verifyOtp(@Body() dto: VerifyOtpDto) {
  await this.otpService.verify(dto.email, dto.code);
  const user = await this.usersService.findOrCreateByEmail(dto.email);
  return { id: user.id, email: user.email, username: user.username };   // csak ami kell
}
```

## Próba
```bash
curl -i -X POST http://localhost:3100/api/auth/otp/request -H "Content-Type: application/json" -d '{"email":"teszt@pelda.hu"}'
# kód a szerver termináljában: LOG [ConsoleMailer] OTP → ...
curl -i -X POST http://localhost:3100/api/auth/otp/verify -H "Content-Type: application/json" -d '{"email":"teszt@pelda.hu","code":"123456"}'
```
