# Lecke 12 – OTP-belépés (1. rész): adatbázis

## A terv
```
POST /api/auth/otp/request  { email }        → kód generálása + „küldés”
POST /api/auth/otp/verify   { email, code }  → ha jó: belépés (fiók, ha még nincs)
```
Sorrend: OTP (ConsoleMailer) → JWT cookie + Guard + @Public() → Google → valódi e-mail → Passkey.

## User – jelszó nélkül
```ts
@Column({ type: 'varchar', length: 32, unique: true, nullable: true })
username: string | null;            // első belépéskor még nincs
```
⚠️ `string | null` (vagy `Date | null`) → **mindig** add meg a `type`-ot, különben: `Data type "Object" ... is not supported`.

## OTP-kódok – `src/auth/otp-code.entity.ts`
```ts
@Entity('otp_codes')
export class OtpCode {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Index() @Column({ length: 255 }) email: string;                         // fiók előtt is kérhető
  @Column({ name: 'code_hash' }) codeHash: string;                         // csak hash!
  @Column({ name: 'expires_at', type: 'timestamptz' }) expiresAt: Date;    // pl. 10 perc
  @Column({ default: 0 }) attempts: number;                                // max 5
  @Column({ name: 'consumed_at', type: 'timestamptz', nullable: true }) consumedAt: Date | null;  // egyszer használható
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt: Date;
}
```
```ts
@Module({ imports: [TypeOrmModule.forFeature([OtpCode])] })
export class AuthModule {}
```

## Migrációk
```bash
npm run migration:generate -- src/migrations/PasswordlessUsers
npm run migration:generate -- src/migrations/CreateOtpCodes
npm run migration:run
```
- Generálás után **mindig nézd át** a fájlt, csak utána futtasd.
- A `down` fordított sorrendben bont (előbb index, aztán tábla).
- Oszlopot módosító `down` adatokkal hibára futhat (pl. NOT NULL üres értékekre) → élesben kézi kiegészítés.

## E-mail-küldés – később
`Mailer` interfész → most `ConsoleMailer` (terminál), élesben szolgáltató. A kód többi része nem változik.
