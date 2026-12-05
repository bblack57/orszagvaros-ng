# Tanulási napló – Ország-város (Angular + NestJS)

> Csak bővíthető: a meglévő szöveg nem módosul, az új bejegyzések a végére kerülnek.

---

## Lecke 00 – Alapok (2026-12-04)

**Cél:** a projekt váza: repó, dokumentáció, NestJS szerver, Angular kliens, `@/` alias.

**Amit csináltunk:**
1. Node.js frissítés nvm-mel: 20.19.0 → 24.23.0 (az Angular 22 Node ^22.22.3 / ^24.15.0 / ^26-ot kér; a Node 20 2026 áprilisa óta nem támogatott). A 20-as megmaradt a szakácskönyvhöz.
2. `orszagvaros-ng` mappa, `.nvmrc` (`24`) → a mappában `nvm use` vált a jó verzióra.
3. `git init --initial-branch=master --object-format=sha1`.
4. Dokumentáció: `README.md`, `docs/terv.md`, `docs/tanulasi-naplo.md`, `.gitignore` (node_modules, dist, .angular, .env).
5. Git azonosító javítása: `user.name` = megjelenő név, a GitHub az **e-mail** alapján köti a commitot a profilhoz. Első commit átírása: `git commit --amend --reset-author --no-edit` (csak push előtt szabad!).
6. GitHub-repó: `bblack57/orszagvaros-ng` (üresen, README nélkül).
7. Külön SSH-kulcs a GitHubhoz: `~/.ssh/id_ed25519_github`, `~/.ssh/config` bejegyzés (`IdentitiesOnly yes`, `UseKeychain yes`), jelszó a macOS kulcskarikában. Teszt: `ssh -T git@github.com`.
8. Remote SSH-URL-lel: `git@github.com:bblack57/orszagvaros-ng.git`, `git push -u origin master`.
9. NestJS 12: `npx @nestjs/cli@latest new server --package-manager npm --skip-git --strict`, CommonJS + Jest; observe: nem, agent skills: none.
10. Port: a 3000 foglalt → `PORT=3100 npm run start:dev` (a `main.ts` a `process.env.PORT`-ot olvassa).
11. Angular 22: `npx @angular/cli@latest new client --skip-git --style=scss --ssr=false`; analytics: nem, AI-eszközök: None. Port: 4200.
12. `@/` alias mindkét oldalon (`"paths": { "@/*": ["./src/*"] }`).
13. Hiba: `TS2307: Cannot find module '@/app/app'` → az `ng serve` gyorsítótára; megoldás: `rm -rf .angular/cache`, újraindítás.
14. `server/AGENTS.md` törölve (AI-eszközöknek szóló sablonfájl).

**Tanulság:** `npx ...@latest` → mindig friss CLI globális telepítés nélkül; `--skip-git` → ne legyen repó a repóban; tsconfig-módosítás után indítsd újra a fejlesztői szervert.

---

## Lecke 01 – NestJS alapok: modul, controller, service (2026-12-05)

**Előtte – tervmódosítás:** amit mindenképp beépítünk, azt korán rakjuk le (nyelvesítés és Bootstrap a kliensen az első oldal előtt, config/env a szerveren, hibakódos hibaválaszok). Az auth nem az elejére kerül, de globális Guard + `@Public()` jelölővel tervezzük, hogy ne kelljen átírni. Bekerült a `docs/terv.md`-be.

**Amit csináltunk:**
1. `npx nest g module categories` → `categories.module.ts` + automatikusan bekerült az `AppModule` `imports` listájába. A CLI relatív importot ír → mindig át kell írni `@/`-ra.
2. `npx nest g service categories --no-spec` → `CATEGORIES` tömb (`as const`), `Category` típus a tömbből, `findAll()`. `@Injectable()` = a NestJS hozza létre és adja át (DI).
3. `npx nest g controller categories --no-spec` → `@Controller('categories')`, `@Get()`, a service a konstruktorban érkezik (DI, nincs `new`).
4. `GET /categories/:key` → `@Param('key')`; ismeretlen kulcsnál a service `NotFoundException({ code: 'CATEGORY_NOT_FOUND' })`-t dob → 404, szöveg helyett hibakód.
5. Hiba 1: sima string visszatérési érték → a NestJS szövegként küldi, nem JSON-ként. Megoldás: objektum (`{ key }`).
6. Hiba 2: TS-hiba, mert a metódus feje még `: Category` volt → `: { key: Category }`.
7. Feladat (Béla önállóan): `letters` modul/service/controller, `GET /letters` + `GET /letters/:key` (`LETTER_NOT_FOUND`).

**Tanulság:** Controller = fogadja a kérést, Service = logika/adat, Module = összefogja; minden modult be kell kötni az `AppModule`-ba. API-ból mindig JSON (objektum/tömb) jöjjön.
