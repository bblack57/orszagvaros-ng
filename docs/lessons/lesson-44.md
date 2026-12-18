# Lecke 44 – Railway

## A projekt
- Projekt: `orszagvaros` (Bela Black's Projects) – két szolgáltatás:
  - **Postgres** (18, `postgres-volume` 5 GB) – europe-west4 (Amszterdam)
  - **orszagvaros-ng** – a GitHub `bblack57/orszagvaros-ng` `master` ágából, a gyökér `Dockerfile` alapján; EU West (Amsterdam), 1 replika
- Próbacím: `https://orszagvaros-ng-production.up.railway.app`

## Lépések (a valódi felület szerint)
1. **New Project → Empty Project** → név → **+ Add → Database → PostgreSQL**.
2. **+ Add → GitHub Repo** → `orszagvaros-ng`. Ha nincs a listában: GitHub → profilkép → **Settings → Applications → Installed GitHub Apps → Railway App → Configure** → *Only select repositories* → kiválasztás → **Save**.
3. A Railway az új szolgáltatást **előkészített változásként** (staged) veszi fel: fent „Apply N changes” + **Deploy** gomb – a változók még az első indítás előtt beállíthatók.
4. **Variables → Raw Editor**:
   ```
   NODE_ENV=production
   DB_HOST=${{Postgres.PGHOST}}
   DB_PORT=${{Postgres.PGPORT}}
   DB_USER=${{Postgres.PGUSER}}
   DB_PASSWORD=${{Postgres.PGPASSWORD}}
   DB_NAME=${{Postgres.PGDATABASE}}
   OTP_SECRET=<openssl rand -hex 32 – új, csak élesben>
   JWT_SECRET=<openssl rand -hex 32 – új, csak élesben>
   GEMINI_API_KEY=…   GEMINI_MODEL=gemini-3.5-flash-lite
   MAX_ROOMS_PER_USER=5   AI_DAILY_LIMIT=500
   MAIL_DRIVER=resend   RESEND_API_KEY=…
   MAIL_FROM="Ország-város <noreply@orszagvaros.feketebela.hu>"
   MAIL_REPLY_TO=belablack57ai@gmail.com
   ```
   `${{Postgres.X}}` = Railway-hivatkozás a PostgreSQL szolgáltatás változóira (jelszócserénél magától frissül). A `PORT`-ot a Railway adja (**8080**).
5. **Settings → Scale → Regions & Replicas:** EU West (Amsterdam), 1.
6. **Settings → Deploy:** a *Custom Start Command* gomb **alatti kis, aláhúzott link**: „+ Add pre-deploy step” → `npm run migration:run:prod`. A Start Command üres marad (a Dockerfile `CMD`-je indít).
7. **Deploy** → napló: 10 migráció lefutott, `Application listening on port: 8080 ⇨ production`.
8. **Settings → Networking → Generate Domain**, port **8080**.

## Próba ✓
Belépés valódi e-mail-címmel (a kód levélben jött), a fordítások betöltődtek, szoba létrehozva, a csevegőablak mozgatható. A teljes játékpróba a saját domainen lesz.

## Tanulság
Claude a felületet nem látja, csak a dokumentációt és az API-t; a Railway felülete változik → előbb képernyőkép, utána utasítás. A kisebb linkeket (nem gombokat) külön jelezni kell.
