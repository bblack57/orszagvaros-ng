# Lecke 42 – Élesre kész kód (levélküldés, statikus fájlok, proxy, migráció)

## Döntések
- **Domain:** `orszagvaros.feketebela.hu` (Béla minden projektje a `feketebela.hu` alá kerül).
- **Egy szolgáltatás:** a Railway-projektben PostgreSQL + a játék; a NestJS szolgálja ki az Angular buildet és az API-t egy címen → nincs CORS, a süti és a WebSocket egyszerű, olcsóbb.
- **Levélküldés: Resend** (HTTPS API) – a Railway Hobby csomagban az SMTP tiltva van. Feladó: `Ország-város <noreply@orszagvaros.feketebela.hu>`, `Reply-To: belablack57ai@gmail.com` (Jupiter olvassa). A Resend-fiók is ezzel a Gmail-címmel.

## Resend + DNS (Rackhost, `feketebela.hu` zóna)
| Típus | Hosztnév | Érték |
|---|---|---|
| TXT | `resend._domainkey.orszagvaros` | DKIM-kulcs (`p=MIGfMA…`) |
| CNAME | `rsend.orszagvaros` | `rsend-euw1.forge.rmta.net` |
| CNAME | `send.orszagvaros` | `send.forge.rmta.net` |
| TXT | `_dmarc.orszagvaros` | `v=DMARC1; p=none;` |

- Mind az `orszagvaros` aldomain alatt → a gyökér SPF (a barát levelezőszervere) érintetlen. A DMARC szándékosan `_dmarc.orszagvaros` (nem a gyökér `_dmarc`), hogy ne ütközzön.
- A Rackhost a `.feketebela.hu` utótagot maga teszi hozzá. A weboldal rekordja (CNAME) független, a deploy után jön. Régió: EU (Ireland). A hitelesítés pár perc alatt megvolt.
- API-kulcs: *Sending access*, „All domains” (hitelesítés előtt csak ez választható) – ha több domain lesz a fiókban, csak erre a domainre korlátozott kulcsra cserélni.

## Kód
- `env.validation.ts`: `MAIL_DRIVER` (`console` | `resend`, alap `console` – kitalált tesztcímekre ne menjen valódi levél: visszapattanás → rossz hírnév), `RESEND_API_KEY`, `MAIL_FROM`, `MAIL_REPLY_TO`
- `mail/resend-mailer.ts`: `fetch('https://api.resend.com/emails')`, `Authorization: Bearer`, `reply_to`, `text` + `html`; hiba → `ServiceUnavailableException({ code: 'MAIL_FAILED' })` (a részletek csak a naplóba). A Geminivel ellentétben itt a hiba nem nyelhető le: kód nélkül nincs belépés.
- `mail/mail.module.ts`: `useFactory` + `inject: [ConfigService]` → `MAIL_DRIVER` szerint `ResendMailer` / `ConsoleMailer` – az `OtpService` nem változott (ezért jó az absztrakció).
- `app.module.ts`: `...(process.env.NODE_ENV === 'production' ? [ServeStaticModule.forRoot({ rootPath: join(__dirname, '..', 'public'), exclude: ['/api/{*path}'] })] : [])` – minden nem-API útvonalra `index.html` (az Angular router dönt).
- `main.ts`: `NestFactory.create<NestExpressApplication>` + `app.set('trust proxy', 1)` – a valódi IP a kéréskorláthoz; `1` = csak egy proxyban bízunk.
- `package.json`: `"migration:run:prod": "node --env-file-if-exists=.env ./node_modules/typeorm/cli.js -d dist/config/data-source.js migration:run"` – `ts-node` nélkül, a `dist`-ből.
- `npm audit --omit=dev` → 0; a süti élesben `secure`, `httpOnly`, `sameSite: 'lax'` ✓

## Próba ✓
Valódi levél a Gmailbe (nem spam, a válasz a Gmailre megy); hitelesítés előtt `403 … domain is not verified` → `MAIL_FAILED` (helyes hibakezelés); `npm run build && npm run migration:run:prod` → `No migrations are pending`.
