# Lecke 13 – OTP (2. rész): levélküldő és kódkérés

```
POST /api/auth/otp/request { email }
  → RequestOtpDto (trim, kisbetű, e-mail-formátum)
  → OtpService.request: 6 jegyű kód → HMAC → otp_codes (10 perc)
  → Mailer.sendOtp (most: ConsoleMailer → terminál)
  → 204 No Content (a kód SOHA nincs a válaszban)
```

## Mailer – cserélhető levélküldő
```ts
// src/mail/mailer.ts – a „szerződés”
export abstract class Mailer {
  abstract sendOtp(email: string, code: string): Promise<void>;
}

// src/mail/console-mailer.ts – fejlesztői megvalósítás
@Injectable()
export class ConsoleMailer extends Mailer {
  private readonly logger = new Logger(ConsoleMailer.name);
  async sendOtp(email: string, code: string): Promise<void> {
    this.logger.log(`OTP → ${email}: ${code}`);
  }
}

// src/mail/mail.module.ts
@Module({
  providers: [{ provide: Mailer, useClass: ConsoleMailer }],   // később: ResendMailer
  exports: [Mailer],
})
export class MailModule {}
```
`abstract class` (nem `interface`), mert a DI futáskor keresi a kulcsot, az interface pedig futáskor eltűnik.

## Hash: HMAC vs. argon2
| | argon2 | HMAC |
|---|---|---|
| Mire | jelszó | rövid életű kód |
| Védelem | lassú számítás | titkos kulcs (`OTP_SECRET`) |
Nálunk nincs jelszó → csak HMAC (Node beépített `crypto`).

`.env`: `OTP_SECRET=...` (`openssl rand -hex 32`), Joi: `Joi.string().min(32).required()`.

## OtpService
```bash
npx nest g service auth/otp --flat --no-spec    # --flat: nincs külön mappa
```
```ts
constructor(
  @InjectRepository(OtpCode) private readonly otpRepo: Repository<OtpCode>,
  private readonly mailer: Mailer,
  private readonly config: ConfigService,
) {}

async request(email: string): Promise<void> {
  const code = randomInt(0, 1_000_000).toString().padStart(6, '0');
  await this.otpRepo.save({ email, codeHash: this.hash(code), expiresAt: new Date(Date.now() + CODE_TTL_MS) });
  await this.mailer.sendOtp(email, code);
}

private hash(code: string): string {
  return createHmac('sha256', this.config.getOrThrow<string>('OTP_SECRET')).update(code).digest('hex');
}
```
`AuthModule`: `imports: [TypeOrmModule.forFeature([OtpCode]), MailModule]`.

## DTO + controller
```ts
export class RequestOtpDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @IsEmail()
  @MaxLength(255)
  email: string;
}

@Post('otp/request')
@HttpCode(204)
async requestOtp(@Body() dto: RequestOtpDto): Promise<void> {
  await this.otpService.request(dto.email);
}
```

## Próba
```bash
curl -i -X POST http://localhost:3100/api/auth/otp/request \
  -H "Content-Type: application/json" -d '{"email":"Teszt@Pelda.hu"}'
docker exec -it shared-postgresql psql -U orszagvaros -d orszagvaros \
  -c "SELECT email, code_hash, expires_at, attempts FROM otp_codes;"
```
`expires_at` UTC-ben (`+00`) → magyar idő −1 óra.
