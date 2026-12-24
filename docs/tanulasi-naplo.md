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

---

## Lecke 02 – Config és env (2026-12-06)

**Cél:** a beállítások (port, később DB, AI-kulcs) `.env`-ből jöjjenek, induláskor ellenőrizve.

**Amit csináltunk:**
1. `npm install @nestjs/config`. Megjegyzés: az `npm audit` figyelmeztetései a fejlesztői eszközökben vannak → `audit fix --force` tilos, deploy előtt átnézzük. A `@parcel/watcher` install-script figyelmeztetése (npm 11 `allowScripts`) figyelmen kívül hagyható.
2. `server/.env` (nincs a gitben) + `server/.env.example` (a gitben, titkok nélkül). Ellenőrzés `git status`-szal.
3. `ConfigModule.forRoot({ isGlobal: true })` az `AppModule` `imports` elején; a `main.ts`-ben `app.get(ConfigService)` (a `main.ts` nem osztály → nincs konstruktoros DI). A `dev` script: `nest start --watch` (port már a `.env`-ből).
4. Próba: `PORT=3101` a `.env`-ben → a szerver a 3101-en indult.
5. `npm install joi`, `src/config/env.validation.ts`: `NODE_ENV` (development/production/test, alap: development), `PORT` (port, alap: 3000) → `validationSchema` a `forRoot`-ban. Próba: `PORT=abc` → a szerver el sem indul: `Config validation error: PORT: "PORT" must be a number` (fail fast).
6. Feladat: `NODE_ENV` a `.env`-be és `.env.example`-be; induláskor `Logger('Bootstrap')` naplózás port + környezet. Javítások: a port egy változóban (ne kétszer kérjük el); a `'Production'` alapértelmezés felesleges és félrevezető volt, mert a Joi-séma alapértéket ad.

**Tanulság:** titok csak `.env`-be; minta `.env.example`-be. Induláskor validálunk → a kód többi részében nem kell „mi van, ha hiányzik” ág. Pontosvessző magyar billentyűzeten: Shift + , (JS-ben nem kötelező, ASI).

---

## Lecke 03 – PostgreSQL + TypeORM + migráció (2026-12-06)

**Döntés:** MySQL helyett PostgreSQL (NestJS + TypeORM mellett ez a leggyakoribb; enum, jsonb, `unaccent`; a Railway mindkettőt támogatja). Helyben a meglévő `shared-postgresql` konténer (pgvector/pg16), de **saját felhasználóval és adatbázissal**, nem a `bblack57` főfelhasználóval. A `docs/terv.md` frissítve.

**Amit csináltunk:**
1. Jelszó: `openssl rand -hex 16`. `.env`: `DB_HOST=localhost`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`; `.env.example` jelszó nélkül.
2. `psql`-ben: `CREATE ROLE orszagvaros WITH LOGIN;` → `\password orszagvaros` (nem marad a shell-előzményekben) → `CREATE DATABASE orszagvaros OWNER orszagvaros;`.
3. Joi-séma bővítése: `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` kötelező (`required()`), `DB_PORT` alap 5432. Próba: hiányzó `DB_PASSWORD` → nem indul.
4. Hiba: a kimenetben `Node.js v20.19.0` → új terminálban kimaradt a `nvm use`. Ill. a `--watch` nem figyeli a `.env`-et → kézi újraindítás kell.
5. `npm install @nestjs/typeorm typeorm pg`; `TypeOrmModule.forRootAsync` (`inject: [ConfigService]`, `useFactory`), `autoLoadEntities: true`, `synchronize: false`. Próba: hibás jelszó → `password authentication failed`, `Retrying (1)...` (9 újrapróbálás).
6. VS Code újraindulás kérdés: TS-szolgáltatás újratöltése normális; ablak-összeomlás ellen `files.watcherExclude` (`node_modules`, `dist`, `.angular`).
7. `npx nest g module users`; `src/users/user.entity.ts` (`uuid` id, `username` 32 egyedi, `email` 255 egyedi, `password_hash`, `created_at`/`updated_at` `timestamptz`); `TypeOrmModule.forFeature([User])`.
8. `src/config/data-source.ts` (TypeORM CLI, `process.env`-ből) + scriptek: `typeorm` (`node --env-file-if-exists=.env -r ts-node/register -r tsconfig-paths/register ...`), `migration:generate`, `migration:run`, `migration:revert`.
9. `npm run migration:generate -- src/migrations/CreateUsers` → `up` (CREATE TABLE) / `down` (DROP TABLE).
10. `npm run migration:run` → a TypeORM telepítette az `uuid-ossp` kiterjesztést (`uuid_generate_v4()`), létrehozta a `migrations` nyilvántartó táblát, tranzakcióban futott.
11. Feladat: `\d users` → `migration:revert` (DROP TABLE, a `migrations`-ből törlés) → tábla nincs → `migration:run` → újra van; `migration:show` → `[X]`.

**Visszajelzés Bélától:** egyszerre túl sok feladat érkezett → mostantól üzenetenként **egy** parancs/lépés, és megvárom a választ.

**Tanulság:** `synchronize: false` + migrációk = kézben tartott, gitben követett DB-változások; `revert` a vészfék.

---

## Lecke 04 – DTO és bemeneti validáció (2026-12-07)

**Cél:** `POST /letters/draw` – a kliens elküldi a már kihúzott betűket (`exclude` = kizár, kihagy), a szerver egy még nem húzottat sorsol.

**Amit csináltunk:**
1. Kérdés: mi a DTO? → osztály, ami leírja, milyen adat jön a kliensről és milyen szabályokkal (entity = DB, DTO = kliens).
2. `npm install class-validator class-transformer`.
3. `main.ts`: `app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }))`.
4. `src/letters/dto/draw-letter.dto.ts`: `@IsOptional()`, `@IsArray()`, `@ArrayUnique()`, `@IsIn(LETTERS, { each: true })`.
5. `LettersService.draw(exclude = [])`: `filter` a maradékra; ha üres → `ConflictException({ code: 'NO_LETTERS_LEFT' })` (409); sorsolás `randomInt`-tel (`node:crypto`), mert a `Math.random()` kiszámítható.
6. Controller: `@Post('draw')`, `@HttpCode(200)` (nem jön létre semmi → nem 201), `@Body() dto: DrawLetterDto`.
7. Próbák `curl`-lel: helyes kérés → `{"key":"L"}` (a `%` a zsh sorvég-jelzése); `Q` betű → 400 (angol szöveges üzenet → később globális hibakezelővel hibakódra alakítjuk); `isAdmin` mező → 400 `property isAdmin should not exist`.
8. Feladat: mind a 31 betű az `exclude`-ban → `{"code":"NO_LETTERS_LEFT"}`.

**Tanulság:** a ValidationPipe a controller előtt szűr; ami a DTO-ban nincs, az nem jut be. A szabályok a meglévő `LETTERS` listából dolgoznak → egy helyen kell módosítani.

---

## Kérdés a Lecke 04 után – curl vs. Postman (2026-12-07)

- `curl` = „client URL”, parancssori HTTP-kliens. Felépítés: `curl [kapcsolók] cím`. Kapcsolók: `-X` metódus, `-H` fejléc, `-d` törzs, `-i` válaszfejlécek + státuszkód, `-v` minden részlet. `\` a sor végén = folytatás a következő sorban.
- Miért `curl`? Egy szövegsor, ami chatbe/jegyzetbe/hibajegybe másolható; mindenhol elérhető (szerver, Docker, Railway); dokumentációk és kollégák is ezt használják. A Postman importálni és exportálni is tud `curl` parancsot.

---

## Lecke 05 – Egységes hibaválaszok (2026-12-07)

**Cél:** minden hiba ugyanolyan formában és hibakóddal jöjjön: `{ statusCode, code, ...extra }`.

**Amit csináltunk:**
1. `ValidationPipe` + `exceptionFactory` → `BadRequestException({ code: 'VALIDATION_FAILED', fields: errors.map((e) => e.property) })`. Próba: `{"exclude":["Q"]}` → `{"code":"VALIDATION_FAILED","fields":["exclude"]}`. Formázási javítás: az `exceptionFactory` a `transform: true,` sorába került → új sor.
2. `src/common/filters/all-exceptions.filter.ts`: `@Catch()` (minden hiba), `HttpException` → `statusCode` + saját `code` vagy a státuszból képzett általános kód (`STATUS_CODES`); egyéb hiba → naplózás + `{ statusCode: 500, code: 'INTERNAL_ERROR' }` (belső részlet nem megy ki).
3. `main.ts`: `app.useGlobalFilters(new AllExceptionsFilter())`.
4. Próbák: `/xyz` → `{"statusCode":404,"code":"NOT_FOUND"}`; `/categories/xyz` → `{"statusCode":404,"code":"CATEGORY_NOT_FOUND"}`.
5. Feladat: ideiglenes `GET /boom` (`throw new Error('Teszt hiba')`) → kliens: `{"statusCode":500,"code":"INTERNAL_ERROR"}`, napló: `ERROR [AllExceptionsFilter] Error: Teszt hiba`. Hiba közben: `this.appService.getBoom()` nem létező metódus → a hibát közvetlenül a controllerben kell dobni. Utána a végpont törölve.

**Tanulság:** a kliens egyféle választ kap, és csak kódot fordít; a részletek csak a szerver naplójába kerülnek.

---

## Lecke 06 – Bootstrap + SCSS az Angularban (2026-12-10)

**Cél:** egységes stílusalap az első saját oldal előtt. ng-bootstrap = a react-bootstrap megfelelője (Bootstrap-komponensek Angular-komponensként, jQuery/Bootstrap JS nélkül). A ng-bootstrap 21.0.0 az Angular 22-höz készült.

**Amit csináltunk:**
1. `npx ng add @ng-bootstrap/ng-bootstrap` → `ERESOLVE` hiba: az npm `@angular/forms@22.3.3`-at hozott volna, ami `@angular/core@22.3.3`-at vár, nálunk 22.3.2 volt. `--force` / `--legacy-peer-deps` tilos (csak elnyomja). Megoldás: `npx ng update @angular/core @angular/cli` → minden Angular-csomag egyező verzióra (core 22.3.3, cli/build 22.3.1). Közben a VS Code újraindult (a `node_modules` teljes újratelepítése → `files.watcherExclude`).
2. Újra `ng add` → a csomagok feltelepültek, de `Cannot statically analyze bootstrapApplication call in src/main.ts` → a `@/` aliasos importokat nem tudta követni, a beállítás félbemaradt → kézzel pótoltuk.
3. `@angular/localize`: `tsconfig.app.json` → `"types": ["@angular/localize"]`; `angular.json` build options → `"polyfills": ["@angular/localize/init"]`. Hiba: a `types` először a `package.json`-ba került (ott más a jelentése, egy szöveget vár → VS Code figyelmeztetés). Tisztázás: `package.json` `type` (modulrendszer) ≠ `package.json` `types` (csomag típusfájlja) ≠ `tsconfig` `compilerOptions.types` (globális típusok).
4. `styles.scss`: `@use 'bootstrap/scss/bootstrap';` (`@use`, nem az elavult `@import`; SCSS-forrás a testreszabhatóság miatt).
5. Az üdvözlőoldal stílusa az `app.html` saját `<style>` blokkjából jött. `styles.scss` = globális, `app.scss` = csak a komponensé (elszigetelve). Az `app.html`-t ideiglenes Bootstrap-próbaoldalra cseréltük. Béla törölte a felesleges `app.scss`-t és a `styleUrl`-t.
6. Testreszabás: `@use 'bootstrap/scss/bootstrap' with ($primary: #2e7d32);` → zöld gomb.
7. `NG8113: All imports are unused` → a `<router-outlet />` kikerült a sablonból, a `RouterOutlet` import felesleges lett → kivettük (a routing leckében visszakerül).
8. Feladat: `NgbTooltip` a gombon (`imports: [NgbTooltip]` az `app.ts`-ben, `ngbTooltip="..."` a HTML-ben) → működik.

**Tanulság:** az Angular-csomagok mindig egyező verzión legyenek (`ng update`); amit egy komponens sablonja használ, azt a komponens `imports` tömbjébe kell tenni.

---

## Lecke 07 – Nyelvesítés: ngx-translate (2026-12-10)

**Döntések:**
- Béla kérése: ahogy szövegek jönnek, azonnal kulcsból, `hu.json`-ból – ne kelljen később átírni.
- A nyelvi fájlok a `client/public/i18n/`-be kerülnek (http-loader, futásidőben töltődik), nem a kódba importálva, mint a React-appban. Ok: Angular-projektekben ez a bevett (régebben `assets/i18n/`).
- Az `en.json` üres marad; a nyelvválasztó és az angol fordítás a végén. A `docs/terv.md` frissítve.

**Amit csináltunk:**
1. `npm install @ngx-translate/core @ngx-translate/http-loader` (18.1.0, Angular 22-kompatibilis). Install-script figyelmeztetések (esbuild, lmdb, …) → nem gond, deploy előtt átnézzük.
2. `public/i18n/hu.json` (`app.*`, `demo.*`, `errors.*` – a szerver hibakódjai pontosan, nagybetűvel), `public/i18n/en.json` = `{}`. Ellenőrzés: `http://localhost:4200/i18n/hu.json`.
3. `app.config.ts`: `provideHttpClient()`, `provideTranslateService({ loader: provideTranslateHttpLoader({ prefix: '/i18n/', suffix: '.json' }), lang: 'hu', fallbackLang: 'hu' })`; a `./app.routes` import `@/`-ra.
4. `app.ts`: `imports: [NgbTooltip, TranslatePipe]`, a felesleges `title`/`signal` törölve. `app.html`: `{{ 'app.title' | translate }}`. Próba: a `hu.json` átírása → az oldalon megváltozott.
5. Feladat: az értesítés, a gomb és a tooltip kulcsra. Tooltip: `[ngbTooltip]="'demo.tooltip' | translate"` (szögletes zárójel = kifejezés). Javítás: az értesítés először beégetve maradt; a `signal` import felesleges volt.

**Tanulság:** `{{ }}` = kiírás, `[attr]="..."` = kifejezés attribútumnak, `| translate` = kulcsból szöveg; a pipe-ot importálni kell a komponensbe.

---

## Lecke 08 – Routing és az első saját oldal (2026-12-10)

**Cél:** a próbaoldal helyett keret (`App`) + `<router-outlet />`, első oldalak: Home (`/`) és NotFound (`**`).

**Amit csináltunk:**
1. `npx ng g component pages/home --skip-tests --style=none` → `home.ts`, `home.html` (üres scss nélkül). Oldalak a `pages/`, újrahasznosítható elemek később a `components/` mappába.
2. `home.html`: `home.title`, `home.subtitle` a `hu.json`-ból; `home.ts`: `imports: [TranslatePipe]`.
3. `app.routes.ts`: `{ path: '', component: Home }`; `app.html`: `<main class="container py-4"><router-outlet /></main>`; `app.ts`: `imports: [RouterOutlet]`. A `demo` kulcsok törlése a `hu.json`-ból.
4. Feladat: NotFound oldal. Hibák: `path: '*'` → `'**'` kell (egy csillag szó szerinti útvonal); hiányzó `RouterLink` import a `notfound.ts`-ben (enélkül a `routerLink` hatástalan); relatív import az `app.routes.ts`-ben; a `demo` rész bennmaradt. Elnevezési szokás: `not-found` / `NotFound` (kötőjel) – maradhat a mostani.
5. Tisztázás: a `RouterLink`-et csak oda kell importálni, ahol a sablon használja (Home-ba nem, NotFound-ba igen) = standalone komponens.

**Tanulság:** az útvonalakat felülről lefelé keresi az Angular, a `**` mindig az utolsó; link = `routerLink` (nincs teljes újratöltés), nem `href`.

---

## Lecke 09 – Keret: fejléc és lábléc (2026-12-10)

**Cél:** Header (navbar) + `<router-outlet />` + Footer, a lábléc mindig alul – saját CSS nélkül, Bootstrap-osztályokkal.

**Amit csináltunk:**
1. Kérdés: miért CLI-vel generálunk? → egységes elnevezés (fájl/osztály/selector), a projekt beállításait követi (`app-` előtag), NestJS-ben be is jegyzi a modulba; munkahelyen ez a megszokott.
2. `angular.json` → `schematics`: komponens `"style": "none"`, `"skipTests": true`; service `"skipTests": true`. Kérdés: miért `none` az `scss` helyett? → ez csak azt dönti el, létrejön-e üres komponens-stílusfájl; a globális `styles.scss` SCSS marad, szükség esetén `--style=scss`.
3. `npx ng g component components/header` → navbar: `navbar bg-primary` + `data-bs-theme="dark"`, `navbar-brand` `routerLink="/"`-lel; `imports: [RouterLink, TranslatePipe]`. Az `App`-ban `<app-header />` (először használt selector), `imports: [RouterOutlet, Header]`.
4. Feladat: Footer. Évszám: `protected readonly year = new Date().getFullYear();` + fordítás paraméterrel: `"© {{year}} Ország-város"` → `{{ 'footer.copyright' | translate: { year } }}`. Mindig alul: külső `div.d-flex.flex-column.min-vh-100`, `main.flex-grow-1`.
5. Hibák: a fejléc és a lábléc a kereten kívül volt; dupla `<router-outlet />`; az évszám kétszer (külön kiírva + paraméter nélküli fordítás); relatív import; a pipe paraméteréből hiányzott a kettőspont (`translate: { year }`); `<p>` alsó margója (`mb-0`); a `demo` rész még mindig a `hu.json`-ban.

**Tanulság:** pipe-paraméter = `érték | pipe: param`; a flexbox-keretbe minden sorelemnek bele kell kerülnie.

---

## Lecke 10 – Az első API-hívás: Angular → NestJS (2026-12-10)

**Cél:** a kliens a szervertől kérjen adatot: kategórialista és betűsorsolás a Home oldalon.

**Amit csináltunk:**
1. Szerver: `app.setGlobalPrefix('api')` → minden végpont `/api` alatt. Kérdés: miért számít a helye? → a `create` után (addig nincs `app`) és a `listen` előtt (a `listen` regisztrálja az útvonalakat); a többi globális beállításhoz képest mindegy.
2. Kliens: `proxy.conf.json` (`/api` → `http://localhost:3100`) + `angular.json` `serve.options.proxyConfig`. Fejlesztés közben így nincs CORS-probléma (a böngésző szemében minden a 4200-ról jön). Próba: `http://localhost:4200/api/categories`.
3. `npx ng g service services/category-api` → `CategoryApi` (`providedIn: 'root'`, `inject(HttpClient)`, `getAll()` → `http.get<string[]>('/api/categories')` = Observable, csak feliratkozásra indul).
4. Home: `toSignal(this.categoryApi.getAll(), { initialValue: [] })`; sablon: `@for (key of categories(); track key)` + `'categories.' + key | translate`; `hu.json`: `categories.*`, `home.categoriesTitle`.
5. Hiba: nem jelent meg a lista → böngésző-gyorsítótár; megoldás: Cmd+Shift+R. Közben a `home.html`-ből kimaradt a cím és a bevezető (a teljes fájl lecserélődött) → visszatéve.
6. Feladat: `LetterApi.draw(exclude = [])` → `http.post<{ key: string }>('/api/letters/draw', { exclude })`; Home: `letter = signal<string | null>(null)`, `draw()` → `.subscribe((res) => this.letter.set(res.key))`; sablon: `(click)="draw()"`, `@if (letter()) { ... }`, `display-1`. Megjegyzések: a fájl fejléc-kommentje még `category-api.ts`; a gombról hiányzik a `type="button"`.

**Tanulság:** `toSignal` = azonnali betöltés (React: useState + useEffect); `subscribe` = eseményre induló kérés; `(esemény)`, `[tulajdonság]`, `{{ kiírás }}`, `@if`, `@for`.

---

## Kérdések a Lecke 10 után (2026-12-10)

- **Miért kell a `type="button"`?** A `<button>` alapértelmezett típusa `submit`; `<form>`-ban kattintásra elküldené az űrlapot. A react-bootstrap `<Button>` ezt magától kiírja, sima HTML-ben nekünk kell.
- **Nincs kész `Button`, `Container`, `Card` a ng-bootstrapben?** Nincs, szándékosan: csak a JS-működést igénylő elemek komponensek (modal, dropdown, tooltip, collapse, datepicker, typeahead, accordion, toast, pagination). A többi sima HTML + Bootstrap-osztály, mert az Angular-sablon maga is HTML. Ismétlődő elemekre saját komponenst írunk.
- **Új Home-koncepció (Béla):** a régi app mintájára kártyák: egyelőre „Játék” (szoba létrehozása / csatlakozás – auth után) és „Szabályok”. Meghívás szobakóddal / linkkel (pl. `/join/AB12CD`), egy felhasználó több szobában is lehet. Jogosultság: globális `user` / `admin` + szobaszintű `host` / játékos.

---

## Lecke 11 – Új Home oldal kártyákkal + Szabályok oldal (2026-12-11)

**Amit csináltunk:**
1. Home: a kategóriák és a betűsorsolás lekerültek (a `CategoryApi` és a `LetterApi` megmarad a játékhoz). Két kártya: `row row-cols-1 row-cols-md-2 g-4`, `card h-100`, `card-body d-flex flex-column`, `card-text flex-grow-1` → egyforma magas kártyák, gombok alul. A Játék gombjai `disabled`; a Szabályok `<a class="btn ..." routerLink="/rules">` (navigál → `<a>`, nem `<button>`). `hu.json`: `home.cards.play.*`, `home.cards.rules.*`.
2. Feladat (Béla): `pages/rules` komponens, `{ path: 'rules', component: Rules }` a `**` előtt, `imports: [TranslatePipe, RouterLink]`, a szabályok kártyákban. Javítások: a fő cím `h1` legyen (`h2` volt); a `card-subtle`, `theme-accent`, `theme-danger` osztályoknak nincs hatásuk → a Bootstrap **6 (alfa)** dokumentációjából származtak, nálunk **5.3.9** van. 5.3-ban: `border-{szín}`, `bg-{szín}-subtle border-{szín}-subtle`, `text-bg-{szín}`. Döntés: Bootstrap 6-ot nem használunk, amíg alfa.
3. Színek (Béla): Primary = Bootstrap alapkék (`#0d6efd`), Info `#2896e6`, Success `#0ff5d7` (először rgb 30,250,170 volt – túl világos szövegnek; alertben a Bootstrap sötétebb `text-success-emphasis`-t használ), Danger `#ff2c66`, Warning `#f3d51d`. `styles.scss`: `@use 'bootstrap/scss/bootstrap' with ($info: ..., $success: ..., $danger: ..., $warning: ...)`. A többi szín később.

**Tanulság:** mindig a telepített verzió dokumentációját nézd (getbootstrap.com jobb felső sarok: 5.3).

---

## Lecke 12 – OTP-belépés (1. rész): adatbázis (2026-12-11)

**Döntések (Béla):**
- Jelszó nincs: csak e-mail + felhasználónév; belépés e-mailes OTP-vel és Google-lel. A passkey marad (OTP/Google után felvehető).
- Sorrend: (1) OTP ConsoleMailerrel, (2) JWT cookie + Guard + `@Public()`, (3) Google, (4) valódi levélküldés, (5) Passkey.
- E-mail: a régi m3gan Google OAuth-kliense (Gmail API a saját fiókkal) nem jó: magán-feladó, teljes postafiók-hozzáférés kockázata, napi limit, lejáró token, lezárt projekt. Opció: külön játék-Gmail vagy tranzakciós szolgáltató (pl. Resend/Brevo) saját domainnel – a deploy előtt döntünk; a kód `Mailer` interfész mögé kerül. Google-belépéshez új OAuth-kliens kell.
- A `docs/terv.md` frissítve.

**Amit csináltunk:**
1. `User` entity: a `passwordHash` törölve; `username` → `nullable` (első belépéskor még nincs). Hiba elkerülve: `string | null` típusnál kötelező a `type: 'varchar'` (különben `Data type "Object" ... is not supported`).
2. `migration:generate -- src/migrations/PasswordlessUsers` → `DROP COLUMN "password_hash"`, `ALTER COLUMN "username" DROP NOT NULL`. A `down` csak üres táblán működne (null felhasználónevek; kötelező oszlop alapérték nélkül) – élesben néha kézzel kell kiegészíteni.
3. `npx nest g module auth`; `src/auth/otp-code.entity.ts` (`otp_codes`: `email` + `@Index()`, `code_hash`, `expires_at`, `attempts` alap 0, `consumed_at` nullable, `created_at`); `TypeOrmModule.forFeature([OtpCode])`.
4. `migration:generate -- src/migrations/CreateOtpCodes` → CREATE TABLE + CREATE INDEX; a `down` fordított sorrendben bont. `migration:run` → mindkettő lefutott, mindig csak az új.

**Tanulság:** migráció előtt mindig átnézzük a generált fájlt; `... | null` mezőnél `type` kell.

---

## Kitérő – info@feketebela.hu levélküldés javítása (2026-12-11)

- A saját levelezés (info@feketebela.hu, a barát által üzemeltetett szerver) nem tudott küldeni: nem volt SPF-rekord.
- `dig TXT feketebela.hu +short` → üres. Rackhost DNS → Új rekord: Hosztnév üres (= a domain), Típus `TXT`, Érték `v=spf1 ip4:193.201.186.122 ~all`, TTL 3600. Ellenőrzés: `dig` → megjelent; próbalevél Gmailbe → megérkezett, „Eredeti megjelenítése” → SPF: PASS.
- Fontos: a **Railway Hobby csomag tiltja a kimenő SMTP-t** (25/465/587/2525) – csak Pro-tól elérhető. Ezért az ország-város élesben HTTPS API-s levélküldő szolgáltatót használ (feladó lehet `@feketebela.hu`); az SPF-et akkor bővíteni kell (`include:...`), egy domainhez csak **egy** SPF-rekord lehet.
- Később: DKIM + DMARC a baráttól.
- Visszajelzés Bélától (ismét): egy üzenet = egy lépés, várni a válaszra.

---

## Lecke 13 – OTP-belépés (2. rész): levélküldő és kódkérés (2026-12-11)

**Amit csináltunk:**
1. `src/mail/mailer.ts`: `export abstract class Mailer { abstract sendOtp(email, code): Promise<void> }`. Abstract class és nem interface, mert az interface futáskor eltűnik, a DI-nek viszont futáskori kulcs kell.
2. `src/mail/console-mailer.ts`: `ConsoleMailer extends Mailer` → `Logger`-rel a terminálba írja a kódot.
3. `npx nest g module mail` → `providers: [{ provide: Mailer, useClass: ConsoleMailer }]`, `exports: [Mailer]`. Később csak a `useClass` cserélődik.
4. `OTP_SECRET` (`openssl rand -hex 32`) a `.env`-be, üresen a `.env.example`-be, Joi: `Joi.string().min(32).required()`. Kérdés: miért HMAC és nem argon2? → hash = egyirányú; argon2 = lassú, jelszóhoz (évekig él, offline próbálgatható); HMAC = gyors, titkos kulccsal, rövid életű kódhoz (10 perc, 5 próba). Jelszó nincs → argon2 nem kell. (Az argon2 csak a Lecke 11 végén, a régi tervnél került elő.)
5. `npx nest g service auth/otp --flat --no-spec`; `AuthModule` `imports`: `MailModule`. `OtpService.request(email)`: `randomInt(0, 1_000_000)` + `padStart(6, '0')`, `createHmac('sha256', OTP_SECRET)`, `save({ email, codeHash, expiresAt: +10 perc })`, `mailer.sendOtp`. `@InjectRepository(OtpCode)` = táblaelérés.
6. `RequestOtpDto` (`@Transform` trim + kisbetű, `@IsEmail()`, `@MaxLength(255)`); `npx nest g controller auth --no-spec`; `@Post('otp/request')` + `@HttpCode(204)` – a kód sosem megy vissza a válaszban.
7. Próba: `curl` → `204 No Content`; napló: `OTP → teszt@pelda.hu: 685543` (kisbetűsítve).
8. Feladat: `SELECT ... FROM otp_codes` → `code_hash` hosszú hash (nem a kód), `expires_at` +10 perc (UTC, `+00`), `attempts` 0.

---

## Lecke 14 – OTP-belépés (3. rész): a kód ellenőrzése (2026-12-11)

**Amit csináltunk:**
1. `npx nest g service users --no-spec` → `UsersService.findOrCreateByEmail(email)` (`findOneBy`, különben `save({ email })`); `UsersModule`: `exports: [UsersService]`.
2. `OtpService.verify(email, code)`: legutóbbi kód → felhasznált? `OTP_INVALID`; lejárt? `OTP_EXPIRED`; ≥ 5 próba? `OTP_TOO_MANY_ATTEMPTS`; hibás? `increment(attempts)` + `OTP_INVALID`; jó → `update(consumedAt)`. Összehasonlítás `timingSafeEqual`-lal (a `===` időzítésből szivárogtathat). Mind `UnauthorizedException` (401).
3. `VerifyOtpDto` (`email` mint eddig, `code`: `@Matches(/^\d{6}$/)`); `AuthModule` `imports`: `UsersModule`; `@Post('otp/verify')` + `@HttpCode(200)` → `{ id, email, username }` (csak a szükséges mezők mennek ki). JWT/belépve maradás még nincs.
4. Próba: kód kérése → `915187` → verify → `200` `{"id":"...","email":"teszt@pelda.hu","username":null}`.
5. Feladat: ugyanaz a kód újra → várt `OTP_INVALID`, de `OTP_EXPIRED` jött. Ok: a `consumedAt: IsNull()` szűrés kihagyta a felhasznált kódot, és egy régebbi, lejárt kódot talált – rejtett hiba: egy régebbi, még érvényes kóddal be lehetett volna lépni új kód kérése után. Javítás: mindig a **legutóbbi** kódot vesszük (`where: { email }`), és utána nézzük a `consumedAt`-et. → `OTP_INVALID`. A felesleges `IsNull` import törölve.
6. Feladat: `hu.json` `errors`: `OTP_INVALID`, `OTP_EXPIRED`, `OTP_TOO_MANY_ATTEMPTS`.

**Tanulság:** a tesztnél a „váratlan” eredmény is információ – itt egy biztonsági hibát mutatott meg.

---

## Lecke 15 – Bejelentkezve maradás: JWT httpOnly cookie-ban (2026-12-12)

**Amit csináltunk:**
1. `npm install @nestjs/jwt cookie-parser`, `npm install -D @types/cookie-parser`.
2. `JWT_SECRET` (`openssl rand -hex 32`) – külön kulcs, nem az `OTP_SECRET`; `.env`, `.env.example`, Joi `min(32).required()`.
3. `main.ts`: `app.use(cookieParser())` → `req.cookies`.
4. `AuthModule`: `JwtModule.registerAsync({ inject: [ConfigService], useFactory: ... secret, signOptions: { expiresIn: '30d' } })`.
5. `verifyOtp`: `jwtService.signAsync({ sub: user.id })` → `res.cookie('access_token', token, { httpOnly, secure: production, sameSite: 'lax', maxAge: 30 nap, path: '/' })`; `@Res({ passthrough: true })`.
6. `src/auth/jwt-auth.guard.ts`: `CanActivate` – cookie → `verifyAsync` → `req.userId = payload.sub`; különben `401 AUTH_REQUIRED` (mindig ugyanaz a kód).
7. `UsersService.findById`; `GET /api/auth/me` + `@UseGuards(JwtAuthGuard)`.
8. Próbák: cookie nélkül `401`; kód → `verify -c /tmp/ov-cookies.txt` → `Set-Cookie: access_token=...; HttpOnly; SameSite=Lax`; `me -b ...` → `200`. A JWT 3 része: fejléc.tartalom.aláírás; a tartalom (`sub`, `iat`, `exp`) olvasható → titok nem kerül bele.
9. Feladat: `POST /api/auth/logout`. Hibák menet közben: a próba a végpont megírása előtt futott (404); `@Res()` passthrough nélkül → a kérés válasz nélkül lóg; a guard + felhasználókeresés felesleges/káros (lejárt tokennel sosem lehetne kijelentkezni); `'404 NOT_FOUND'` nem érvényes kód; `@HttpCode(204)`; `async` nélkül, `: void` visszatérési típussal (szándékot jelez, véd a véletlen `return` ellen). Végeredmény: `204`, `Set-Cookie: access_token=; Expires=1970...` → `me` → `401`.

---

## Kiegészítés – saját kérdés-válasz fájl (2026-12-12)

- Béla kérése: a kérdései és a válaszok egy külön, gitbe nem kerülő fájlban: `docs/kerdesek-valaszok.md` (témák szerint, dátummal, visszamenőleg feltöltve). A gyökér `.gitignore`-ba felvéve; `git status` → nem jelenik meg. Commit tag nélkül: „kérdések-válaszok fájl kizárása a gitből”.

---

## Lecke 16 – Globális Guard és `@Public()` (2026-12-12)

**Cél:** minden végpont alapból védett; a nyilvánosakat kifejezetten jelöljük → egy elfelejtett jelölés legfeljebb túl szigorú, nem véletlenül nyitott.

**Amit csináltunk:**
1. `src/auth/public.decorator.ts`: `IS_PUBLIC_KEY = 'isPublic'`, `Public = () => SetMetadata(IS_PUBLIC_KEY, true)` („cédula”).
2. `JwtAuthGuard`: `Reflector` a konstruktorban; `getAllAndOverride(IS_PUBLIC_KEY, [context.getHandler(), context.getClass()])` → ha nyilvános, `return true` (metóduson és osztályon is keresi).
3. `AuthModule`: `providers: [..., { provide: APP_GUARD, useClass: JwtAuthGuard }]` → minden végpontra, DI-vel (megkapja a `JwtService`-t, `Reflector`-t). Próba: `/api/categories` → `401`.
4. `@Public()`: `otp/request`, `otp/verify`, `logout`. A `me`-ről a `@UseGuards` törölve (a globális guard védi). Próba: kódkérés → `204`.
5. Feladat: `CategoriesController` → `@Public()` az **osztályon**; `LettersController` → védett. Hibák: a `@Public()` először csak a `findAll` metóduson volt (a `/categories/city` védett maradt), a `draw` nyilvános lett, a `me`-n bennmaradt a `@UseGuards` (kétszer futott a guard). Javítás után: `/categories/city` `200`, `/letters/draw` `401`, `/letters` `401`. Megjegyzés: az `isPublic` ellenőrzés legyen a `canActivate` legelején.

**Tanulság:** a próba csak azt bizonyítja, amit tesztel – mindig a kódot is át kell nézni.

---

## Döntés – gyorsabb első éles verzió (2026-12-12)

- Béla célja: minél előbb működő NestJS + Angular referencia a GitHubon, és utána egy másik projekt (a saját webszerver lekapcsolásához).
- Javaslat (elfogadva): az első éles verzióból kimarad a Google-belépés, a passkey és az AI-ellenőrzés (helyette OTP + host-ellenőrzés) → kb. 15 lecke múlva éles; utána bővítések. README képernyőképekkel és élő linkkel. A másik projekt az MVP élesítése után, ne párhuzamosan. Bevétel csak akkor, ha a játékot ténylegesen játsszák.

---

## Lecke 17 – Belépés a kliensen (2026-12-13)

**Amit csináltunk:**
1. `npx ng g service services/auth` → `Auth`: `interface CurrentUser { id, email, username }`, `user = signal<CurrentUser | null>(null)`, `isLoggedIn = computed(...)`, `loadMe()` (`subscribe({ next, error })`). Kérdés: miért `interface` és nem `type`? → objektum → interface, unió → type (szokás, egységesség).
2. `App` konstruktor: `inject(Auth).loadMe()` → induláskor `GET /api/auth/me` (belépés nélkül `401` – rendben).
3. Fejléc: `Auth.logout()`; `@if (auth.user(); as user) { név/e-mail + Kijelentkezés } @else { Belépés link }`; `user.username ?? user.email`; `hu.json` `auth.*`.
4. `Auth.requestOtp()` / `verifyOtp()` – Observable-t ad vissza (az oldal iratkozik fel); `verifyOtp`: `.pipe(tap((user) => this.user.set(user)))`.
5. `npx ng g component pages/login`, útvonal `login` a `**` előtt (először kimaradt → 404), `hu.json` szövegek (`codeSent` paraméterrel).
6. `login.ts`: Reactive Forms – `fb.nonNullable.group({ email: [Validators.required, Validators.email], code: [Validators.required, Validators.pattern(/^\d{6}$/)] })`; `step` signal (`'email' | 'code'`), `loading`, `errorCode`; `markAsTouched()`; hibakód: `err.error?.code`; siker után `router.navigateByUrl('/')`.
7. `login.html`: `[formGroup]`, `formControlName`, `(ngSubmit)` (Enterre is), `[class.is-invalid]`, `inputmode="numeric"`, `autocomplete="one-time-code"`, `form-control-sm`, hiba: `'errors.' + code | translate`.
8. Próba: kód kérése → beillesztés → főoldal, fejlécben az e-mail. Feladat: F5 → bent marad; kijelentkezés → „Belépés”; rossz kód → „Hibás kód.”; `abc` e-mail → piros keret, nincs kérés. Mind működött.

---

## Lecke 18 – Felhasználónév megadása (2026-12-13)

**Amit csináltunk (szerver):**
1. `src/users/dto/update-username.dto.ts`: `@Transform` (trim), `@Matches(/^[\p{L}\p{N}_.-]{3,32}$/u)` – betű (ékezetes is), szám, `_ . -`, 3–32 karakter; `u` = Unicode-mód. Nincs kisbetűsítés.
2. `UsersService.updateUsername(userId, username)`: `createQueryBuilder('u').where('LOWER(u.username) = LOWER(:username)').andWhere('u.id <> :userId').getExists()` → foglalt: `409 USERNAME_TAKEN`; nincs felhasználó: `404 USER_NOT_FOUND`; különben `save`. Paraméterezett lekérdezés (SQL-befecskendezés ellen).
3. `src/auth/current-user-id.decorator.ts`: `createParamDecorator` → `@CurrentUserId() userId` (a `@Req()` + `req.userId` helyett).
4. `npx nest g controller users --no-spec` → `@Patch('me')` (részleges módosítás; „me” → más nevét nem lehet átírni; védett, mert nincs `@Public()`).
5. Próba curl-lel: belépés (`-s -c`) → `PATCH /api/users/me {"username":"Béla"}` → `"username":"Béla"`.

**Amit csináltunk (kliens):**
6. `Auth.updateUsername()` → `http.patch` + `tap(user.set)`.
7. Feladat (Béla, segítséggel): `pages/username` oldal + `username` útvonal; Reactive Form (`Validators.required`, ugyanaz a regex), `save()` → `updateUsername` → főoldal; `hu.json` `username.*` + `errors.USERNAME_TAKEN`; `login.ts`: `next: (user) => navigateByUrl(user.username ? '/' : '/username')`.
   Javítások menet közben: felesleges `step`/`changeUsername`; `(ngSubmit)` csak összehasonlított, nem hívta a `save()`-et; `type="username"` → `type="text"`, `id` = `label for`; a szövegek először az `auth` részbe (és a login `intro`-ja) kerültek; a `USERNAME_TAKEN` és a login-átirányítás kimaradt.
8. Próba: `masik@pelda.hu` → belépés után a név-oldalra vitt; `Béla` → „foglalt”; másik név → elfogadva.

---

## Lecke 19 – Szobák (1. rész): adatbázis és létrehozás (2026-12-13)

**Amit csináltunk:**
1. `npx nest g module rooms`; `src/rooms/room.entity.ts`: `rooms` (`code` 6 karakter, egyedi; `@ManyToOne(() => User, { onDelete: 'CASCADE' })` + `@JoinColumn({ name: 'host_id' })` és külön `hostId` oszlop; `enum RoomStatus` (lobby/playing/finished) → PostgreSQL-enum, alap `lobby`; `created_at`).
2. `src/rooms/room-member.entity.ts`: `room_members` – összetett elsődleges kulcs (`room_id` + `user_id` két `@PrimaryColumn`), két `@ManyToOne` CASCADE-del, `joined_at`. „Sok a sokhoz” kapcsolat → külön tábla. `forFeature([Room, RoomMember])`.
3. `migration:generate -- src/migrations/CreateRooms` → CREATE TYPE (enum), 2 tábla, 3 FOREIGN KEY; a `down` fordított sorrendben (FK → táblák → enum). `migration:run` ✓.
4. `RoomsService.create(hostId)`: `dataSource.transaction(manager => ...)` – a szoba és a host tagsága együtt jön létre (vagy egyik sem); kód: `CODE_ALPHABET` hasonló karakterek nélkül (`0/O`, `1/I`), 6 karakter, `randomInt`, max. 10 próba ütközés ellen.
5. `RoomsController`: `@Post()` → `201 Created` (itt tényleg létrejön valami), `@CurrentUserId()`, védett.
6. Próba: a régi cookie-fájl eltűnt (a macOS újraindításkor üríti a `/tmp`-t) → újra belépés curl-lel → `POST /api/rooms` → `{"code":"X7VFKA","status":"lobby"}`.
7. Feladat: JOIN-os lekérdezés (`room_members` ⨝ `rooms` ⨝ `users`) → `X7VFKA | lobby | Béla`.

---

## Lecke 20 – Szobák (2. rész): csatlakozás, szoba adatai, kilépés (2026-12-13)

**Amit csináltunk:**
1. `rooms/dto/join-room.dto.ts`: `@Transform` (trim + nagybetű), `@Matches(/^[A-HJ-NP-Z2-9]{6}$/)` (= a `CODE_ALPHABET`).
2. Kérdés: jól értem a NestJS felépítését? → pontosítás: a DTO nem DB-művelet, hanem a kliens adatának leírása/ellenőrzése; nem minden mappában van controller/service (a modul mindig); Module = bejegyzés, Controller = kérés/válasz, Service = logika + DB.
3. `RoomsService` konstruktor: `@InjectRepository(Room)`, `@InjectRepository(RoomMember)`. `join(code, userId)`: nincs → `404 ROOM_NOT_FOUND`; már tag → visszaadja (nem hiba, pl. újratöltés); nem `lobby` → `409 ROOM_NOT_JOINABLE`; különben `save`. Kérdés: számít a metódusok sorrendje? → nem; olvashatóság: folyamat sorrendje, public előbb, private utána.
4. `@Post('join')` + `@HttpCode(200)` (tagság jön létre, nem szoba).
5. Próba második felhasználóval (`masik@pelda.hu` = Yoda, külön cookie-fájl `/tmp/ov-masik.txt`): `{"code":"x7vfka"}` → `200`, nagybetűsítve.
6. `getForMember(code, userId)`: `find({ where: { roomId }, relations: { user: true }, order: { joinedAt: 'ASC' } })`; nem tag → `403 ROOM_FORBIDDEN` (≠ 401); csak `id` + `username` megy ki (e-mail nem – személyes adat). `@Get(':code')` + `code.toUpperCase()`. Próba: Béla és Yoda csatlakozási sorrendben.
7. Feladat: `leave(code, userId)`: `404`; host → `409 HOST_CANNOT_LEAVE` (a törlés **előtt**); `membersRepo.delete(...)`; `Promise<void>`. Controller: `@Post(':code/leave')` + `@HttpCode(204)` + `@Param('code')`. Hibák: először `join`-t hívott és nem létező `dto`-t használt. Próba: Yoda kilép `204` → Yoda `403` → Béla (host) `409`.
8. Mellékes: a `;` a VS Code-ban nem működött (Mac magyar billentyűzet: a Shift + , kérdőjel) – később magától rendbe jött.

---

## Lecke 21 – Szobák a kliensen (1. rész, folyamatban) (2026-12-13)

**Megbeszélés:** curl-nél a fejlécek többnyire feleslegesek → próbaparancsok mostantól: `curl -s -w ' → %{http_code}\n' ...` (csak törzs + státusz); `-i` csak ha egy fejléc kell. Pontosítás: az `-s` nem a fejléceket rejti, hanem a folyamatjelzőt.

**Amit csináltunk:**
1. `npx ng g service services/room-api` → `RoomApi`: `type RoomStatus` (unió), `interface RoomSummary`, `RoomMember`, `RoomDetails extends RoomSummary`; `create()`, `join(code)`, `get(code)`, `leave(code)` (template string: `` `/api/rooms/${code}` ``).
2. Home: „Szoba létrehozása” → ha nincs belépve `/login`, különben `roomApi.create()` → `router.navigate(['/room', room.code])`; `loading` signal.
3. `npx ng g component pages/room`, útvonal `room/:code`, `app.config.ts`: `provideRouter(routes, withComponentInputBinding())` → `readonly code = input.required<string>()` (az útvonal-paraméter automatikusan az inputba kerül; React: props).
4. Betöltés `ngOnInit`-ben (ott már ki van töltve az input; konstruktorban még nem), `implements OnInit`; `room` és `errorCode` signal. `NG8113` figyelmeztetés: a `TranslatePipe` még nem volt használva a sablonban → a sablonnal eltűnt.
5. `room.html`: három állapot (`@if` adat / `@else if` hiba / `@else` betöltés), játékoslista `list-group`, a host jelölése halvány „host” felirattal (nem badge). `hu.json` `room.*`.
6. Kérdés: a pgAdminben nem látszott az `orszagvaros` adatbázis → Databases → Refresh.
7. Meghívó link: `inviteLink = computed(() => `${location.origin}/join/${this.code()}`)`, másolás `navigator.clipboard.writeText` + 2 mp-es „Másolva!” (`copied` signal, `setTimeout`), `input-group`.
8. Kilépés gomb: `isHost = computed(() => this.room()?.hostId === this.auth.user()?.id)`; hostnak nem jelenik meg; `leave()` → főoldal. Rendezés: előbb a signalok, utána a belőlük számolt `computed`-ok.

**Visszajelzés Bélától:** a `/join` oldal feladatként túl nagy volt (új oldal + útvonal + belépés-ellenőrzés + hibák + kétfelhasználós próba, csak tippekkel). Ez nem az a tanulási mód, amiben megállapodtunk. → Holnap a `/join` oldalt **együtt, lépésenként** építjük; a lecke végi feladatok kicsik, és pontosan az előtte együtt megcsinált minta kis változatai.

Folytatás: `/join/:code` oldal, Home „Csatlakozás” gomb, hibakódok a `hu.json`-ba, kétfelhasználós próba (privát ablak).

---

## Lecke 21 – Szobák a kliensen (2. rész, befejezés) (2026-12-14)

**Új tanulási mód (megállapodás):** négy szint – (1) megmutatom, (2) megkérdezem, hogyan oldaná meg, és én választok, (3) ő javasol, választ és megoldja, (4) egyedül oldja meg. Minden feladatnál jelölöm a szintet; új fogalom mindig 1-es szinttel indul. A lecke eleje: rövid „Miért kell ez?”. Minden feladathoz számozott folyamat (1. … 2. …). **Egy üzenet = egy feladat.**

**Amit csináltunk:**
1. `npx ng g component pages/join`, útvonal `join/:code`. Kérdések: mit kell az `app.routes.ts`-be importálni (csak azokat az oldalakat, amelyekre útvonal mutat); mit jelent a `component` a parancsban (a generálandó elem típusa).
2. `Join.ngOnInit`: ha nincs belépve → `/login`, különben `roomApi.join(code)` → lobby / hibaüzenet + „Vissza a főoldalra”.
3. Hiba: a beillesztett `/join` link belépve is a `/login`-ra dobott → versenyhelyzet (`loadMe` aszinkron). Javítás: `loadMe()` Observable-t ad vissza (`tap`, `catchError` → `of(null)`), `provideAppInitializer(() => inject(Auth).loadMe())`, az `App` konstruktorából kikerült.
4. Második felhasználó sima új ablakban → felülírta a cookie-t (Yoda lett „host”) → privát ablak kell. Próba: Béla (host) + Yoda ✓, `AAAAAA` → „Nincs ilyen szoba” ✓.
5. Főoldal „Csatlakozás” (2-es szint, 5 lépéses folyamattal): `hu.json` `codePlaceholder`; `FormControl` (egymezős, `nonNullable`); `ReactiveFormsModule`; `joinRoom()` (`trim().toUpperCase()`, üresnél `return`, `navigateByUrl`). Javítások: a `loading.set(true)` törölve (nincs szerverhívás); fölösleges `else`/`return` ki.
6. Elrendezés: a `d-flex` egy sorba nyomta a gombot és a mezőt, a gombszöveg kettétört. Döntés: fix szélességű kártyák saját `card-grid` osztállyal (CSS grid), 336px (tableten a `container` 696px-es belsejébe pont kifér kettő), 768px-től 2 oszlop. Kártyán belül `row g-2` + `col-12`. `input-group-sm`. A Bootstrap-példából hozott `aria-*` attribútumok javítva.
7. A 3 és 4 kártyás rács-változat a `terv.md`-be került („Később (UI)”).

**Visszajelzés Bélától:**
- Ne írjak egyszerre több (4) feladatot – egyet, és várjak.
- Ne azt írjam, hogy „rossz helyen van”, hanem pontosan mit tegyen („töröld, mert …”).
- Ne nevezzek ismert mintának olyat, ami új (a `FormControl` nem volt a login oldalon).
- Flex helyett grid / row + col; a kártyák legyenek fix szélességűek, ne nyúljanak a képernyővel.

---

## Lecke 22 – Szobanév (1. rész, folyamatban) (2026-12-14)

**Előtte (Lecke 21 után):** a lobbyban a meghívó link mező helyett egyetlen „Link másolása” gomb (csak a host látja), kattintásra 2 mp-re „Másolva!”. A link végleg marad (más csatornán küldhető). A `hu.json`-ból a `room.inviteLink` törölve.

**Döntések:** sorrend: szobanév → „Saját szobáim” kártya (3 kártyás rács) → törlés; tagok + online állapot a WebSocket után (asztalon egér fölé, mobilon hosszan nyomva); átnevezés MVP után. A szobát továbbra is a kód azonosítja. A név nem kötelező; üresen `null`, ilyenkor a kód látszik. `terv.md`-be: forgalomfigyelés (akár Home Assistanttal), támogatási lehetőség, Jitsi videocset.

**Amit csináltunk:**
1. `room.entity.ts`: `@Column({ type: 'varchar', length: 40, nullable: true }) name: string | null;` – javítások: `unique` nem kell (a név nem azonosító), `roomname` → `name`, 32 → 40.
2. Migráció: `migration:generate -- src/migrations/AddRoomName` (beszédes név; az első próbálkozás `UPdateneme` volt) → `ALTER TABLE "rooms" ADD "name" character varying(40)` → `migration:run` ✓.
3. `dto/create-room.dto.ts`: `@Transform` (csak `trim`, nagybetűsítés nélkül), `@IsString()`, `@IsOptional()` (új), `@MaxLength(40)`, `name?: string;`.
4. `RoomsService.create(hostId, name?)`: `manager.save(Room, { code, hostId, name: name || null })` – az üres szöveg is `null` legyen.
5. Controller: elsőre új végpont lett (`@Post('name')`) → helyesen a meglévő `@Post() create` kapja a `@Body() dto: CreateRoomDto`-t, és visszaadja a `name`-et is.
6. `getForMember`: `name: room.name` a válaszba.
7. Próba curl-lel: névvel → `"Pénteki család"` `201`; `{}` → `null`; `"   "` → `null`; `GET /api/rooms/G7XT6K` → név is ✓. Kérdés: miért jön létre minden hívásra új szoba, ha a cookie-fájl nem változik? → a cookie csak azt mondja meg, ki vagy; a `POST /api/rooms` minden hívásra új szobát hoz létre.

**Megállapodás Bélával:** minden új rész előtt átbeszéljük a tervet: mit csinálunk, mely fájlok változnak és miért, milyen sorrendben, mit és honnan kell importálni (és mit miért nem). Csak utána kódolunk, lépésenként; Béla többet fog kérdezni.

Folytatás: kliens – `RoomApi` (`name`), `hu.json`, `home.ts` (`roomName`), `home.html` (névmező), `room.html` (cím: név vagy kód, alatta a kód).

---

## Lecke 22 – Szobanév (2. rész, befejezés) + Bootswatch téma (2026-12-15)

**Amit csináltunk:**
1. Bootswatch Spacelab téma: a letöltött `bootstrap.min.css` v6 alfa + kész, teljes Bootstrap volt (duplikáció) → helyette `npm install bootswatch@5.3`, `styles.scss`: `variables` → `bootstrap` → `bootswatch` (`@import`, mert a téma változófájlja nem adható át `@use … with`-tel). Saját színek kivéve.
2. Hiba: `Could not resolve ".../spacelab||file:https://fonts.googleapis.com..."` → `$web-font-path: false;` az importok elé (`!default` felülírása; Google Fonts ki).
3. `@import` figyelmeztetések elnémítva: `angular.json` → `stylePreprocessorOptions.sass.silenceDeprecations: ["import"]`; `ng serve` újraindítás.
4. `RoomApi`: `RoomSummary.name: string | null`; `create(name?: string)` → `{ name }`. Kérdés: miért áthúzott a `name`? → paraméter nélkül a globális, elavult `window.name`. Pontosítás: a `RoomApi` is osztály, de a `name` paraméter, nem mező.
5. Szerver: a `join` válasza is visszaadja a `name`-et (a kliens típusa ezt ígéri).
6. `hu.json`: `home.cards.play.namePlaceholder`; `home.ts`: `roomName` `FormControl`, `create(this.roomName.value)`. Hibák: elsőre üres `create()` és `['/room', room.code, room.name]` (rossz URL).
7. `home.html`: egy gomb – a „Szoba létrehozása” a névmező mellé költözött (`btn-primary`, `maxlength="40"`). Béla kérdése: kell-e külön gomb → nem. Béla: ő a szobán belül adta volna meg → ez az átnevezés lesz, később.
8. `room.html`: `h1`: `r.name ?? ('room.title' | translate)`, alatta halványan a kód. Kérdés: miért `h1` aloldalon? → oldalanként egy `h1` (SPA-ban minden útvonal egy oldal).
9. Próba: névvel létrehozott szoba → lobby, név a címben; pgAdmin: a név a kódhoz tartozik ✓.

---

## Lecke 23 – Navbar és „Szobáim” kártya (2026-12-15)

**Amit csináltunk:**
1. Navbar „Főoldal” link (Béla kérése): hibák – `href="#"` → `routerLink="/"`; `active` mindig rajta → `routerLinkActive` + `exact: true` + `ariaCurrentWhenActive="page"` (pontosítás: az `aria-current`-et nem teszi rá magától).
2. Felhasználói lenyíló menü: `data-bs-toggle` (Bootstrap JS, nincs betöltve) → ng-bootstrap `ngbDropdown` (4 direktíva), `navbar-expand`. Kilógott jobbra → navbarban nincs pozicionálás, `dropdown-menu-end`. Béla `overflow: hidden`-t javasolt → nem: eltakarja a hibát. Fekete menü → `data-bs-theme` öröklődik → `light`; felső sáv → két egymásba ágyazott `ngbDropdownMenu`. A kisebb menüpont és az info szín későbbre.
3. `nav.greeting`: `"Szia, {{username}}!"` (vessző a megszólítás előtt), `translate: { username: ... }`.
4. Terv: a lista mindazokat a szobákat mutatja, ahol tag vagy. Szín: host → `primary`, többi → `secondary`; WebSocket után: játszanak benne → `success`, nem → `warning` (egy helyen: `roomColor`).
5. Szerver: `findForMember(userId)` – elsőre a `getForMember` sorai maradtak (`roomsRepo`, `room.id`, `user`) → `membersRepo`, `where: { userId }`, `relations: { room: true }`, `DESC`, `map`. `@Get('mine')` a `:code` elé; metódusnév `mine` (kérdés: mi a különbség a `@Get('mine')` és a `mine()` között). `create`/`join` válaszában `hostId`. curl ✓ (9 szoba).
6. Kliens `room-api.ts`: `hostId` → `RoomSummary`; `mine()` – elsőre `post` + `hostId` paraméter → GET, paraméter nélkül (a szerver a cookie-ból tudja; különben bárki lekérhetné más szobáit), `RoomSummary[]`; a `get` második paramétere nem törzs.
7. `styles.scss`: `card-grid-3` (768px: 3. kártya középen, 1200px: 3 oszlop).
8. `hu.json`: `home.cards.myRooms` – elsőre legfelső szintre került, majd a példa `"..."` értékei szó szerint; végül a régi blokk is bent maradt → javítva.
9. `home.ts`: `implements OnInit` (Béla kérdése: új osztály kell? → nem); `ngOnInit` nem lehet `protected`; kérdések: mi az `ngOnInit`, mi az Observable; `myRooms` signal hiányzott; `roomColor` – elsőre `room.id === room.hostId`.
10. `home.html`: 3. kártya (három állapot, `@for … track`, `list-group-item-{{ roomColor(r) }}`, `[routerLink]`), `auth` → `protected`.
11. Béla kérése: fix kártyamagasság, görgethető lista → `grid-auto-rows: 1fr` + `.card-scroll` (`flex: 1 1 0; min-height: 0; overflow-y: auto`); a HTML-rész nélkül a „Játék” kártya nyúlt meg.
12. Próba: Béla és Yoda (privát ablak), mobil és tablet nézet ✓; a szobanévre kattintva a lobbyba visz.

---

## Lecke 24 – Játékoslista a lobbyban, szoba törlése (2026-12-15)

**Amit csináltunk:**
1. Béla ötlete: játékosok vízszintes `list-group`-ban, host `success`, többiek `info`. Figyelmeztetés: a `list-group-horizontal` nem tör sort → reszponzív változat (`-sm`). Átnézés: `style="border: none"` → `border-0`; `<p class="h6">` → `<h2 class="h6">` (fejezetcím). A „host” felirat a név alatt (`small lh-1`) nem az volt, amit Béla elképzelt → egyelőre kikommentelve, nyitott kérdés.
2. Törlés – Béla javaslata: (a) kuka ikon a „Szobáim” listában megerősítéssel, (b) host törlés gombja a lobbyban. Döntés: előbb a lobby (egyszerűbb; a lista ikonkészletet és a link-kattintás kezelését igényli). Megerősítés `confirm()` helyett Bootstrap alerttel, két gombbal (Béla ötlete) → nem kell `TranslateService`. A Bootstrap-példa SVG ikonja nálunk nincs meg → ikon nélkül.
3. Szerver `remove`: elsőre `===` (a `leave`-ből másolva) → `!==`; hiányzó `await`; `Promise<void>` (kérdés: mit ad vissza → semmit, csak „kész”). Controller `@Delete(':code')` + `204`. curl: `403` / `204` / `404` ✓.
4. Kliens: `RoomApi.remove` (elsőre `delete` név + `, {}`); `confirmingDelete` signal (elsőre `confirm` névvel és `RoomDetails | false` típussal); `remove()`; `room.html` alert; `hu.json` szövegek. Próba: Mégse / Törlés → eltűnik a „Szobáim” listából ✓.

---

## Lecke 25 – WebSocket (1. rész): kapcsolat és hitelesítés (2026-12-16)

**Megbeszélés:** „Miért kell ez?” (REST: a kliens kérdez; WebSocket: a szerver is szólhat), a 25–28. lecke terve, a mai lépések és fogalmak (Gateway, `handleConnection`, handshake, `client.data`).

**Amit csináltunk:**
1. Szerver csomagok: `@nestjs/websockets@12`, `@nestjs/platform-socket.io@12`, `cookie`. 24 sebezhetőség → `npm audit --omit=dev` → 0: mind fejlesztői eszközökben (nem `--force`).
2. `npx nest g gateway rooms --no-spec` → `rooms.gateway.ts`, a `RoomsModule` `providers`-be beírva; a relatív importot `@/` aliasra javítottuk.
3. `AuthModule`: `exports: [JwtModule]`; `RoomsModule`: `imports: [..., AuthModule]` (modul = zárt doboz; exports kinyitja, imports kéri).
4. Gateway (1-es szint, megmutatva): `OnGatewayConnection` / `OnGatewayDisconnect`, cookie a handshake-ből (`parse`), `verifyAsync`, `client.data.userId`, hibánál `client.disconnect()`, `Logger`.
5. Hiba: `Module '"cookie"' has no exported member 'parse'` → a `cookie` 2.0 települt (ESM, `parseCookie`) → `npm install cookie@1`.
6. Kliens: `socket.io-client`; `proxy.conf.json` `/socket.io` + `ws: true`, `ng serve` újraindítás; `ng g service services/realtime` → `Realtime` (`io()`, `connected` signal, `connect`/`disconnect`); `room.ts` `ngOnInit`: `realtime.connect()` (a mezőnév `realTime` → `realtime`).
7. Próba: belépve `Connected: <id>` ✓; privát ablakban belépés nélkül `Connection rejected` ✓.

**Kérdések:** Ennyi volt a szerveroldal? → a hitelesítés nagy része már megvolt (JWT, `JwtService`); a következő leckékben jön a szobába lépés, az értesítések, az online állapot. Hasonlít a Kafkára / MQ-ra? → eseményalapú, a szoba ~ topic; de nincs tárolás/visszaolvasás, nincs bróker, nincs kézbesítési garancia; több szerverpéldánynál adapter (Redis/Kafka) köti össze őket.

---

## Lecke 26 – WebSocket (2. rész): belépés a szobába, élő játékoslista (2026-12-16)

**Megbeszélés:** „Miért kell ez?” – Socket.IO-szobák; terv, új fogalmak (`@WebSocketServer`, `@SubscribeMessage`, `@MessageBody`, `@ConnectedSocket`, `ngOnDestroy`), üzenetnevek `téma:esemény` formában.

**Amit csináltunk:**
1. `JwtAuthGuard`: `context.getType() !== 'http'` → átenged (a globális Guard a WebSocket-üzenetekre is lefutna, és HTTP-kérést keresve `AUTH_REQUIRED`-et dobna).
2. Gateway (megmutatva): `@WebSocketServer() server`, `RoomsService` a konstruktorban; `room:enter` → `getForMember` (tagság-ellenőrzés) → `client.join(code)` → `server.to(code).emit('room:updated', room)`; `room:leave` → `client.leave(code)`; `typeof code` ellenőrzés DTO helyett.
3. `Realtime`: `emit`, `on<T>` (leiratkozó függvényt ad vissza).
4. `room.ts`: `OnDestroy`; `unsubscribe` mező; `ngOnInit`: előbb feliratkozás, aztán `room:enter`; a REST-es `get` marad; `ngOnDestroy`: `room:leave` + leiratkozás.
5. Próba: Yoda csatlakozik → Béla lobbyjában frissítés nélkül, azonnal megjelenik ✓

---

## Lecke 27 – WebSocket (3. rész): kilépés és törlés élőben (2026-12-16)

**Amit csináltunk:**
1. `RoomsService`: `getForMember` kettéválasztva → `getDetails(code)` (betöltés, jogosultság nélkül – csak belső használatra) + `getForMember` (tagság-ellenőrzés). Béla: hasonlót csinált már a saját kódjában; a `getDetails` máshol is újrahasználható.
2. Gateway: `notifyUpdated(code)` (`getDetails` → `room:updated`), `notifyDeleted(code)` (`room:deleted`, adat nélkül – a szoba már törölve). Kérdés: kell-e a `getDetails` → csak a `notifyUpdated`-ben.
3. Controller: `RoomsGateway` a konstruktorban; `join`/`leave` után `notifyUpdated`, `remove` után `notifyDeleted`. Hiba: a `leave`-ben előbb értesített, utána léptetett ki (a régi lista ment volna ki) → sorrend csere.
4. Kliens `room.ts`: `unsubscribers` tömb, `room:deleted` → főoldal, `ngOnDestroy`: `forEach((off) => off())`.
5. Próba: kilépés és törlés élőben ✓

**Megállapodás:** a hiányzó `;` miatt nem szólok; ha látom, magam pótolom a fájlban, és haladunk tovább.

---

## Átnézés: a belépés útja a kódban (2026-12-16)

Béla kérése: az `auth` és a `rooms` mappa átnézése „mintha először látnék kódot”, egy konkrét példán, lépésenként. Előbb általános hasonlat (irodaház) + ábra – Béla: jó, de konkrét példa kell, valódi nevekkel. Ezután 4 lépés (kliens → szerver állomásai → `OtpService.request` → `OtpService.verify`), Béla pontosításaival (csak az osztályt importáljuk; a kód nem megy vissza a kliensnek). Jegyzet: `docs/belepes-folyamat.md`. Folytatás később: 5. lépés (felhasználó, token, cookie), majd a `rooms`.

Béla: új funkciót érdemes ebben a sorrendben fejleszteni (kérés útja szerint).

---

## Lecke 28 – WebSocket (4. rész): ki van online a lobbyban (2026-12-16)

**Amit csináltunk:**
1. `onlineIds(code)`: `server.in(code).fetchSockets()` → `data.userId` → `Set` (ismétlés nélkül) → tömb.
2. `notifyUpdated`: `{ ...room, onlineIds }` – elsőre `{ }` nélkül (`...room, onlineIds`) → „must have a [Symbol.iterator]” hiba; magyarázat: a `...` objektumban másol, függvényhívásban kiterít. Béla összefoglalója → pontosítás: új objektum, nem a `room`-ba toljuk; „online” = bent van a lobbyban.
3. `enter`: `client.data.roomCode = room.code` + `notifyUpdated` (a régi `emit` helyett). Béla kérésére soronként elmagyarázva a régi és az új sorokat.
4. `leave`: `client.data.roomCode = undefined` + `notifyUpdated(...).catch(() => {})`; `handleDisconnect` `async`: ha volt `roomCode`, `notifyUpdated`. Elsőre `notifyDeleted(client)` → hibás (törlést üzenne; kód kell, nem kapcsolat; `if` hiányzott).
5. Kliens: `RoomDetails.onlineIds?: string[]` (elsőre kimaradt → TS2339 a sablonban); `room.html`: `opacity-50`, ha nincs az online listában.
6. Próba: Yoda bezárja az ablakot → Béla listájában elhalványul ✓

**Kérdés:** Miért nem a controllerrel kezdtük? → a WebSocket-események a Gatewaybe érkeznek (az a recepció); a segédmetódust azért írtuk előbb, mert a recepció-metódusok használják (belülről kifelé). Béla kérése: a tervben a kérés útja szerinti sorrendet mutassam.
**Visszajelzés:** minden lépésnél a fájl teljes útvonalát kell kiírnom.

---

## Lecke 29 – A kör adatmodellje (2026-12-16)

**Döntések Bélával (6. fázis):** a kör vége szobánként választható; először „mindenki beküldte” + a host lezárhatja, később időre. Pörgető: a lobbylista sorrendjében körbe (a családi játék mintájára: mindig a következő indít); aki nincs bent, kimarad → a pörgetőt eltároljuk. „Pörgetés” / „Stop”, a betűt a szerver sorsolja (a kliensen csak animáció). Körszámláló. Pontozás: 1 / 0,5 / 0. Leckék: 29 adatmodell, 30 pörgetés (szerver), 31 játékfelület, 32 beküldés és lezárás. Mind a `terv.md`-ben.

**Amit csináltunk:**
1. `round.entity.ts` (megmutatva): `RoundStatus` enum (`enumName: 'round_status'`), `@Unique(['roomId', 'number'])`, `spinner`, `letter: string | null` (varchar 2), `startedAt`/`endedAt` sima `@Column`. Béla: hasonlít egy Prisma schemára → igen, de itt maga az osztály a leírás.
2. `round-answer.entity.ts`: elsőre üres osztály → a `room-member.entity.ts` mintájából táblázattal levezetve; `answers` `jsonb`, `Partial<Record<Category, string>>`.
3. `npx nest g module rounds`, import `@/`-ra; `TypeOrmModule.forFeature([Round, RoundAnswer])`.
4. `migration:generate -- src/migrations/CreateRounds` → átnézve (enum, 2 tábla, 4 CASCADE FK; a `down` fordított) → `migration:run` ✓.

**Kérdés:** Honnan tudja a generálás, mit kell migrálni? → `data-source.ts` `entities` mintája (`*.entity.ts`) + összevetés az adatbázissal, a különbség kerül SQL-be. Béla: „eddig nem értettem, miért kell ilyen macerásan elnevezni a fájlokat”.

---

## Lecke 30 – Pörgetés a szerveren (2026-12-16)

**Amit csináltunk:**
1. Terv a kérés útja szerint (két végpont: „Pörgetés”, „Stop”; ellenőrzések; értesítések; módosuló modulok). Mellékhatás: `playing` szobába nem lehet csatlakozni (később lazítható).
2. `nest g controller/service rounds` – kérdés: létrehozza a mappát? → már létezett, abba tette. Importok `@/`-ra. DTO nem kell (kód az URL-ből, felhasználó a cookie-ból).
3. Modulok: `LettersModule`/`RoomsModule` `exports`, `RoundsModule` `imports` (elsőre kimaradt). Kérdés: az `exports` arra kell, hogy más fájlban használjuk? → modul szint (DI-példány), nem fájl szint (TypeScript `export`).
4. Gateway: `onlineIds` nyilvános, `emitToRoom` („postás”).
5. `RoundsService` (megmutatva): konstruktor, `nextSpinnerId` (példával: `start`, `%`, első bent lévő).
6. `RoomsService.setStatus` – elsőre `update({ id: room.id, status: room.status })` → `update(roomId, { status })`.
7. `spin` (`existsBy` + `In`, `NOT_YOUR_TURN`, `countBy` + 1, `setStatus`), `stop` (`Not(IsNull())`, `select`, `draw`, `as Letter`, módosítás + `save`).
8. `RoundsController` (`rooms/:code/rounds`, `toDto`, `emitToRoom` + `notifyUpdated`).
9. Próba curl-lel: Béla elsőre `403` → ok: szerver-újraindulás után a lobby nem lép be újra a Socket.IO-szobába (`onlineIds` üres) → frissítés után `201`; stop → **N**; `409 ROUND_IN_PROGRESS` ✓. A `HFVR8R` szoba `playing` állapotban maradt (lezárás: 32. lecke).

**Kérdés:** „Megvan neked a teljes kód, vagy menet közben találod ki?” → a terv előre megvan, a kódot lépésenként írom, mindig a meglévő fájlok alapján; a minták ismétlődnek. Nem emlékezni az elejére normális – a `docs/` és a kód a „memória”.

---

## Lecke 31 – Játékfelület (1. rész, folyamatban) (2026-12-16)

**Amit csináltunk:**
1. Szerver: `RoundsService.current(code, userId)` (tagság + legutóbbi kör vagy `null`) – elsőre a `spin` ellenőrzései maradtak benne (`NOT_YOUR_TURN`) → mindenki olvashatja; `RoundsController` `@Get('current')` (elsőre `stop`-ot hívott). curl ✓.
2. Kliens: `ng g service services/round-api` (az Angular 22 CLI `@Service()`-t generál = `@Injectable({ providedIn: 'root' })`); `RoundStatus`, `Round`, `current` / `spin` / `stop`.
3. Kérdés: a `RoundStatus` a szerveren is megvan? → igen; külön projekt, nem importálható. Béla: `.env`-ben? → nem (futásidejű szöveg; a típus csak fordításkor él). Megoldás: `shared/` csomag (npm workspaces) a deploy előtt – a tervbe; addig `// egyezzen: server/…` megjegyzés.
4. `room.ts`: `round` signal + `current()` betöltés; `round:spinning` / `round:started` feliratkozás; `nextSpinnerId` és `isMyTurn` `computed` (ugyanaz a szabály, mint a szerveren – csak megjelenítés); `myId`; `spin()` / `stop()` + `actionError` (a lobby megmarad hibánál).
5. `room.html`: `@switch (round()?.status)` – `spinning` (Stop a pörgetőnek), `playing` (a betű), `@default` (Pörgetés / várakozás). `hu.json`: `round.*`, `errors.NOT_YOUR_TURN`, `ROUND_IN_PROGRESS`, `NO_SPINNING_ROUND`.
6. Újrakapcsolódás javítása: `realtime.on('connect', …)` → `room:enter` újra + a kör újratöltése (a lemaradt üzenetek miatt). Próba: csak a szerver újraindítva, frissítés nélkül pörgetés ✓.

**Visszajelzés:** túl sok dolog egy üzenetben (válasz + feladat keveredett) → egy üzenet = egy feladat, fájlútvonallal; a szerver újraindítását Béla tudja, nem kell körülírni.

Folytatás (31/2): pörgés-animáció, betűkártya, a 7 kategória mezője előtöltve.

---

## Lecke 31 – Játékfelület (2. rész, befejezés) (2026-12-16)

**Megbeszélés:** két saját komponens a `components/` mappában; új fogalmak: komponens egy oldalon belül, `input()` (React: props), `effect()` (React: `useEffect`). A betűket (`GET /api/letters`) és a kategóriákat (`GET /api/categories`) a szerverről kérjük → nincs újabb duplikáció.

**Amit csináltunk:**
1. `LetterApi.getAll()`.
2. `ng g component components/letter-card`: `status`/`letter` inputok, `effect` + `setInterval` (80 ms) + `onCleanup`; kártya `card-header` „Aktuális betű”, `display-1`.
3. Beillesztés: `row` – `col-md-8` (a kör kártyája) + `col-md-4` (`<app-letter-card>`); a `playing` ág szövege `round.playing` (`{{number}}. kör – …`). Hiba: NG8002 – a `LetterCard` a `@Component.imports`-ból hiányzott (a fájl-import nem elég); a `round.playing` kulcs kimaradt a `hu.json`-ból.
4. `ng g component components/answer-sheet`: `FormRecord` (mezők futás közben), `addControl`, `effect` az előtöltéshez (`CS` → `Cs`); sablon `@for` + `[formControlName]`, `col-md-6 col-lg-4`, `autocomplete="off"`.
5. Beillesztés: `@if (round()?.status === 'playing' && round()?.letter; as letter)`.
6. Próba: Pörgetés → pörgő kártya → Stop → betű + 7 előtöltött mező mindkét ablakban ✓ („Wow”).

---

## Lobby elrendezés a régi játék mintájára (2026-12-16, este)

Béla kérése: a lobby nézzen ki úgy, mint a régi játékban. Hiba a korábbi változatban: `class="rov"` (`row` helyett) → nem kerültek egymás mellé a kártyák. Új `room.html` (Béla kérésére teljes fájlként): nagy kártya – fejléc (Játékosok · Szoba · Kód · Állapot, `row`/`col`, badge nélkül), törzs (játékosok, a kör üzenete, törlés-megerősítés), lábléc (Pörgetés/Stop, Link másolása, Törlés/Kilépés, `w-100`); mellette `col-lg-3` betűkártya; alatta a válaszlap. Rejtett `h1` (`visually-hidden`). `hu.json`: `room.codeShort`, `room.status`, `room.statuses.*`, `round.yourTurn`.

Az elrendezés tetszik; a színek nem. **Döntés:** „A” irány – mint a régiben: kék oldalháttér, sötét kártyák (`data-bs-theme="dark"`), mert a túl világos háttér este zavaró. Megvalósítás: holnap, a 32. lecke után.

Kiegészítés (Béla ötlete): a válaszlap címkéi a mező elé kerültek (`input-group` + `<label class="input-group-text">`) – mobilon helyet spórol. Hibák: `<span [for]>` (a `for` csak `label`-en van, NG8002), majd `<label>…</span>` (NG5002). Egyforma címkeszélesség: saját `.answer-label { width: 6rem; }` (a kért 30 px kevés); a dupla rés (`mb-3` + `g-3`) megszüntetve. Kérdés: mire jó a `[for]`? → a címkére kattintva fókusz, és a képernyőolvasó ebből tudja a mező nevét.

---

## Lecke 32 – Pörgés modalban (2026-12-17)

**Béla ötletei (helytakarékosság):** (1) a pörgetés modalban – most; (2) a csevegő és a videócsevegő lebegő, összecsukható, húzható ablakban (Angular CDK `cdkDrag`) – később, a tervbe. Döntés: a modal mindenkinél megnyílik, a Stop csak a pörgetőnél; a 32. a modal, a 33. a beküldés és lezárás.

**Amit csináltunk:**
1. Terv: `NgbModal`, `<ng-template>`, `viewChild`; a szerver üzenete nyitja/zárja a modalt (`effect` a kör állapotán).
2. `room.ts`: `NgbModal`, `spinTemplate` (`viewChild`), `spinModalRef`, `spinnerName`, konstruktor `effect` (`centered`, `fullscreen: 'sm'`, `backdrop: 'static'`, `keyboard: false`), `ngOnDestroy` zárja.
3. `room.html`: Béla tegnapi javításai (halvány címkék kettősponttal, `list-group-horizontal`) mellett – Béla kérésére én illesztettem be: a lábléc Stop ága ki, `round.spinningBy` a törzsben, `<ng-template #spinModal>` a végén; `hu.json` `round.spinningBy`. Béla kérésére a teljes fájl a chatben is.
4. Próba ✓.

**Később:** dizájn finomítása (Bélának így még nem tetszik), az „Aktuális betű” kártya esetleg kikerül a lobbyból; színek (kék háttér, sötét kártyák).

---

## Lecke 33 – Beküldés és a kör lezárása (2026-12-17)

**Döntések:** „mindenki beküldte” = mindenki, aki épp bent van a lobbyban; a host bármikor lezárhatja, ilyenkor a be nem küldött válaszokat a kliens magától beküldi (a szerver a lezárt kör válaszát még elfogadja, ha az illető nem küldött be semmit); beküldés után a mezők letiltva, pipa a névnél, „(1/2)”.

**Amit csináltunk:**
1. `SubmitAnswersDto` (`@IsObject()`); `cleanAnswers` („ne bízz a kliensben”).
2. `finishRound`, `submit` (`existsBy` → `ALREADY_SUBMITTED`, `every` az `onlineIds`-on, később `finished` jelző a controllernek), `finish` – elsőre a `findOneBy`-ból kimaradt a `status: Playing` és a `null`-ellenőrzés.
3. Controller: `current/answers` (`round:progress`, utolsónál `round:finished` + `notifyUpdated`), `current/finish`.
4. Kliens: `RoundApi.submit/finish`; `answer-sheet`: `output()`, `submitted` input → `disable()`, `values()` (`getRawValue`), „Kész vagyok” gomb; `room.ts`: `submittedIds`, `hasSubmitted`, `viewChild(AnswerSheet)`, `submit`, `finish`, WS-kezelők (kérdés: hová kerül a két új `on(...)` → a `push(...)` zárójelébe); `room.html` teljes fájlként (host 4 gombja, pipa, „Beküldve…”).
5. Próba ✓ (mindketten beküldik; host-lezárás automatikus beküldéssel).

**A 6. fázis (a kör menete) kész.**

---

## Lecke 34 – Kör megszakítása (2026-12-17)

**Béla ötlete:** a host „Abort” gombja: a szoba vissza a kör előtti állapotba. Összevetés a „Kör lezárásával” (táblázat a lecke jegyzetében); mellékesen megoldja a beragadt pörgést. Béla: „ráér, ha macerás” → nem macerás, most; megerősítéssel.

**Amit csináltunk:**
1. `RoundsService.abort` – elsőre a `findOneBy` csak `Playing`-et keresett, és bekerült a `spin`-ből egy fordítva működő `inProgress` ellenőrzés; a `setStatus` hiányzott → javítva.
2. Controller `current/abort` (204) – elsőre: hiányzó `await`, fordított paraméterek, `roundsService` a `roomsGateway` helyett, `emitToRound` elírás. Javítás után a fájlban mégis a régi sor maradt → próbán `ROOM_NOT_FOUND` és a szerver leállt (elkapatlan Promise-hiba) → javítva.
3. Kliens: `RoundApi.abort`, `confirmingAbort`, `abort()`, `round:aborted` → `current()` újratöltés; `room.html` teljes fájl: 5 host-gomb `col-md`-vel, megerősítés a lobbyban és a modalban.
4. Próba: megszakítás pörgés közben (modalból) és kör közben ✓

---

## Lecke 35 – Automatikus pontozás és eredménylista (2026-12-17)

**Béla célja:** minél hamarabb működő játék → pontozás. Döntések: *forduló* = egy pörgetés, *kör* = hosttól hostig; a játék nyelve szobánként (`language`, alapértelmezés `hu`); a régi program ellenőrzésének áttekintése (API-k, csak pontos egyezés, hibánál „mindent elfogad”) → később AI. Béla: csak a saját válaszok látszódjanak → a host mindenkit lát (a 36. leckében ő jelöl érvénytelent), a többiek csak magukat; a hostnál is csak a pontozás lezárásáig (36.). A fejléc egyszer: Béla mintája (első `li` a fejléc, a többit a ciklus).

**Amit csináltunk:**
1. Entitások (`rooms.language`, `round_answers.scores/total`) + migráció (az SQL átnézve).
2. `ScoringService` (kettős betű szabály, „Nagykanizsa” egyben – nincs hiba).
3. `finishRound` → `scoreRound`; elsőre `getDetails` → TS2339 (az én hibám: rossz metódust írtam) → `getById` a `RoomsService`-ben.
4. Béla: összezavar a `rooms`/`rounds` → tisztázva (szoba / forduló).
5. Proxy `ECONNREFUSED` sorok → `transports: ['websocket']`, `reconnectionDelayMax`; csak akkor jönnek, ha a szerver épp áll (pl. `--watch` újraindulás).
6. Késve beérkező válasz → újrapontozás (`&& !finished` elsőre kimaradt).
7. `results()` + `GET current/results` (curl ✓), kliens `RoundResult`, `round-results` komponens, `room.ts`/`room.html` bekötés; aztán szerveroldali szűrés, rács-elrendezés, `round.player`.
8. „kör” → „forduló” a `hu.json`-ban (a szabályoldal tartalmát később átírjuk).
9. Próba Bélával és Yodával ✓

---

## Lecke 36 – A host érvénytelenít, pontozás lezárása (2026-12-17)

**Döntések:** Béla kérdése: hány lecke van még? → becslés: 36, 37–38 AI, csevegés, deploy. A `shared/` csomag a deploy utánra, helyette online csevegés a deploy előtt (egy online játéknál fontosabb); utána funkciónként fejlesztjük, közben más projekt is lesz. Cél: holnapra csak a csevegés és a deploy maradjon. A 36. terve elfogadva: jelölés kattintással, újrapontozás, „Pontozás lezárása”, pörgetés csak utána.

**Amit csináltunk:**
1. `overrides` (jsonb, `{}`) és `scoredAt` oszlop; migráció – Béla kérésére futtatás előtt ellenőrizve; kézzel hozzáadott `UPDATE` a régi fordulókra.
2. `ScoringService.accepted()` (`??`: a host döntése előbb).
3. `RoundsService`: `scoringRound`, `setVerdict`, `closeScoring`, `spin` tiltás, `results` szűrés; az `overrides` a válaszba – ezt én hagytam ki elsőre.
4. `SetVerdictDto` – hiba: `import type` kell a `Category`-hoz (`isolatedModules` + `emitDecoratorMetadata`); Béla kérdése: egy sorban? → `import { CATEGORIES, type Category }`.
5. Controller: `PATCH current/answers/:userId`, `POST current/close`, `toDto` + `scoredAt`; curl ✓.
6. Kliens: `round-api`; `round-results` (`editable`, `verdict`); Béla ötletei: áthúzás helyett `text-bg-danger`, és színek pontonként (1 success, 0,5 info, 0 secondary) → `cellClass()`; `room.ts` – a `Round.scoredAt` kimaradt a 8. lépésből → TS-hiba, pótolva; `room.html`, `hu.json`.
7. Próba Bélával és Yodával ✓

---

## Lecke 37 – AI-ellenőrzés (Gemini) (2026-12-17)

**Terv elfogadva:** azonnali gépi pontozás, AI a háttérben egy kéréssel, gyorsítótár az adatbázisban, host felülbírálhat, hibánál nincs AI-döntés. A 38. lecke: OpenAI tartalék + korlát.

**Amit csináltunk:**
1. `answer_checks` tábla + migráció (átnézve).
2. Béla: „nincs is még kulcs” 😃 → AI Studio kulcs, `.env`, `.env.example`.
3. Kulcs kipróbálása curllel – a hosszú parancs beillesztésnél elakadt a terminál → `scripts/test-gemini.sh`; az AI jól döntött (litvánia ✓, litvánial ✗, nagykanizsa ✓, gyxyz ✗).
4. `env.validation.ts` (a kulcs nem kötelező), `AiService`, `AiModule`, `RoundsModule`.
5. Béla kérdése: modult modulba importálunk? → igen; service/controller a konstruktorban kér (DI).
6. `ScoringService` (`ai` paraméter, `candidates`); `RoundsService` háttér-ellenőrzés.
7. Az én hibám: a host kattintása után az AI-döntések elvesztek volna → `scoreRound` mindig a gyorsítótárból olvas (`askAi = false`).
8. `rejectedByAi`, `results()` + `aiRejected` – hiba: a `getForMember` eredményéből hiányzott a `language` (az én hibám) → `getDetails` + `language`; elsőre a `find()` beállításai közé került.
9. Kliens: `aiRejected`, háromállapotú kattintás, „· AI” jelölés.
10. Próba ✓

---

## Lecke 38 – Korlátok (2026-12-17)

**Döntések:** az OpenAI-tartalék elhalasztva (cél: holnapra csak csevegés + deploy); helyette napi AI-korlát. Béla ötlete: egy felhasználó legfeljebb 5 szobát hozhat létre (robot ellen) → kiegészítés: egy robot több fiókot is csinálhat, ezért kéréskorlát is (`@nestjs/throttler`). A 39. lecke: játékszabályok a régi játék alapján, kiegészítve (nyelv szerinti ellenőrzés, AI, host felülbírálás) – előbb szövegként jóváhagyásra.

**Amit csináltunk:**
1. Env változók – a két Joi-sor a `.env`-be került → a szobakorlát nem működött (10 szoba); a `dist` friss volt, a kód jó → `grep MAX_ROOMS .env` mutatta meg. Tanulság a lecke jegyzetében.
2. Szobakorlát (`ROOM_LIMIT_REACHED`); a `rooms.service.ts`-ből kikerült egy véletlen `import { string } from 'joi'`.
3. Napi AI-korlát az `answer_checks` mai soraiból (új tábla nélkül). Az első tesztet rosszul írtam meg (a betűt a szerver sorsolja; valódi szavakat javasoltam) → helyes teszt; a `.env` után újraindítás kellett.
4. `HttpThrottlerGuard`, `ThrottlerModule`, `@Throttle` a belépésen; `npm audit fix --force` nem.
5. Próba ✓

---

## Lecke 39 – Korábbi válaszaim + a host modalja (2026-12-18)

**Béla ötlete:** a legutóbbi 20 saját válasz görgethetően, név nélkül; a host ellenőrzése modalban. Pontosítás: kell egy szerveroldali végpont is. Magasság: 100px helyett 200px + `sticky-top` fejléc. A szabályok oldal a 40. lecke lett.

**Amit csináltunk:**
1. `history()` + `GET history`. A curl `401` → Béla kérdése: miért, ha be vagyok jelentkezve? Elsőre rosszul írtam (újraindítás) – a macOS `/tmp` takarítása; böngésző ≠ curl. `scripts/login.sh`, majd `server/.cookies/` (gitignore). Elsőre a `verify` kimaradt, egyszer a kód helyén a szöveg maradt.
2. Kliens: `HistoryItem`, közös színező függvények (`Pick`), `answer-history` komponens, `room.ts` (`history`, `scoreModal`), `room.html`, `hu.json`. Hiba: `AnswerHistory` kimaradt az `imports`-ból (NG8002).
3. Próba: a „Vxs” elsőre elfogadva – a tegnapi `AI_DAILY_LIMIT=1` bent maradt (az `answer_checks`-ben nem volt bent, `psql`-lel ellenőrizve). Béla kérdése: csak a helyes válaszokat mentjük? → nem: az AI mindkét döntését (jó/rossz) gyorsítótárazzuk; a pont a `round_answers`-ben van.
4. Újraindítás után ✓ (AI is).

---

## Lecke 40 – Szabályok oldal (2026-12-18)

Döntés: a) HTML a `hu.json`-ban + `[innerHTML]` (a b) listás megoldás sok kulcs és sablon lett volna). A szöveget én tettem be a `hu.json`-ba (tartalom), Béla a kódot: `withInMemoryScrolling`, `sections` tömb, sablon (`routerLink="."` + `[fragment]`, `[id]`, `[innerHTML]`). Elsőre működött ✓

---

## Lecke 41 – Csevegés (2026-12-18)

**Döntések:** adatbázis + HTTP küldés + WebSocket terjesztés. Béla: „nem azt beszéltük, hogy mozgatható és összecsukható lesz?” (képek: LinkedIn, CIB, OTP) – igen, a „Később (UI)” tervben szerepelt; most egyszerűbb → `@angular/cdk`, csak frontend.

**Amit csináltunk:**
1. Szerver: entitás + migráció (átnézve), DTO, service, controller, modul; curl ✓ (elsőre `401`: a `login.sh` óta a süti a `.cookies/`-ban – újra kellett lépni, a `server` mappából futtatva).
2. Kliens: `chat-api`, `chat` komponens (`afterRenderEffect`, `DestroyRef`), majd lebegő változat (`open`, `unread`, `CdkDrag`, CSS grid).
3. Hibák: Béla a kártyás bekötést szándékosan kihagyta (úgyis változik) – rendben; az `import { Chat }` a `chat.ts`-be került (önimport → ütközés); a `(ngSubmit)` nem működött (nincs `NgForm`) → az oldal újratöltődött → `(submit)="$event.preventDefault(); send()"` – az én hibám.
4. Próba Bélával és Yodával ✓

---

## Lecke 42 – Élesre kész kód (2026-12-18)

**Döntések:** domain `orszagvaros.feketebela.hu`; egy szolgáltatás (Béla: „nem tudom, ez pontosan mit jelent” → magyarázat a Railway projekt/szolgáltatás különbségével, az M3gan példáján); Resend + `Reply-To` a Jupiter-féle Gmailre (Béla ötlete: a Gmail-fiók legyen, hogy Jupiter is kezelje → feladónak nem, válaszcímnek és fióknak igen). Béla kérése: egyszerre mindig csak egy kérdés. Ötletek: Obsidian-memória Claude-nak is (a deploy után beszéljük meg); a context/limit sáv a csevegőmező fölött mod → csak Claude Code-ban működik.

**Amit csináltunk:**
1. Resend-fiók (Gmaillel, nem GitHubbal), domain EU régióval, 4 DNS-rekord a Rackhostnál (Béla: hol a szerkesztés? → a Rackhostnál új rekord; Name/Content ↔ Hosztnév/IP vagy hosztnév), Verify → pár perc múlva Verified.
2. API-kulcs (csak „All domains” választható hitelesítés előtt), `.env`.
3. `MAIL_DRIVER`, `ResendMailer`, `MailModule` `useFactory`. Teszt: elsőre a `console` maradt (az én utasításomban alapnak `console` volt – könnyű átsiklani), majd `403 domain is not verified` → hitelesítés után megjött ✓
4. `@nestjs/serve-static`, `trust proxy`, `migration:run:prod` (a szkriptsort elsőre a terminálba írta – a `package.json`-ba kell), `npm audit --omit=dev` = 0.

---

## Lecke 43 – Dockerfile (2026-12-18)

Béla kérdései: miért kell helyben kipróbálni, ha a Railway a GitHubról épít? (gyorsabb hibakeresés, az éles mód még sosem futott); kötelező-e a Dockerfile? (nálunk igen: két alkalmazás egy repóban); Makefile kell-e? (itt nem). OrbStack fut.
1. `.dockerignore`, `Dockerfile` (három lépcső), `docker build` elsőre ✓
2. `docker run` → `EACCES` a `hu.json`-ra (az én eszközöm `600`-zal mentette) → Béla javaslata: a jogosultságot javítsuk (`chmod -R a+rX client/public`) + `--chown` a Dockerfile-ban.
3. A konténer nem állt le Ctrl+C-re (PID 1) → `--init` sem segített a már futón → `docker kill` ✓
4. Próba éles módban ✓. A szóközös felhasználónév nem kell (Béla).

---

## Lecke 44 – Railway (2026-12-18)

1. Projekt + PostgreSQL (ellenőrizve a Railway API-n: europe-west4).
2. GitHub-hozzáférés a Railway Apphoz – Béla: „hogy jutok el ide?” → GitHub menüútvonal.
3. A szolgáltatás előkészített változásként jött létre → a változók az első indítás előtt; új éles titkok (`openssl rand -hex 32`).
4. A régió: a felület EU West-et mutatott, az API még `us-west2`-t (el nem indított szolgáltatásnál) – a Deploy után europe-west4 ✓.
5. **Béla jogos kritikája:** nem létező menüpontokat írtam (Pre-deploy Command mező) – „valós utasításokat kérek; nézd meg, mi van a felületen, és csak utána adj utasítást”. Képernyőkép alapján: a „+ Add pre-deploy step” egy kis link a Start Command gomb alatt. Béla: a kisbetűs linkre nem gondol az ember, ha „írd be ide” az utasítás.
6. Deploy ✓ – a porton is javítani kellett: 8080 (nem 3000, ahogy előre írtam).
7. Próbacím, belépés valódi levéllel, szoba, csevegő ✓

---

## Lecke 45 – Saját domain (2026-12-18)

Béla: a heti keret 87%-a elfogyott → a Railway-oldalt én állítottam be API-n. Rackhoston két rekord (CNAME + `_railway-verify` TXT); félreértés: „megvagyok a rackhoston” = kész vagyok. ~5 perc múlva **https://orszagvaros.feketebela.hu** működik ✓ 🎉 A játék élesben fut.


---

## Lecke 46 – Logó és megosztási előnézet (2026-12-23)

**Döntések:** a logó a D vázlat (kérdőjel + 7 pötty). Az első vázlatok (térképtű, földgömb) félrementek – Béla: ez nem országról és városról szól, hanem kvízszerű tudásfejlesztő játék. A megosztási kép fotómontázs, nem rajz (Béla kérése); minden eleme B betűs.

**Amit csináltunk:**
1. `logo.svg`, `favicon.ico` (én); logó a `header.html`-ben (Béla) – elsőre jó.
2. Prompt a ChatGPT-nek: az első lapos rajzot kért (az én hibám, a tervben montázs állt) → új, fotórealisztikus prompt → jó kép. Vágás, cím, logó, B betű: én.
3. `index.html`: `lang="hu"`, cím, leírás, Open Graph címkék (Béla) – elsőre jó.
4. Később: iPhone- és Android-ikonok.
5. Főoldal (Béla kérése, a commit előtt): háttérkép, áttetsző header és footer, üveghatású kártyák.
6. Béla ötlete: a kártya alapból világos, egérre sötétebb és megmozdul – a régi játék `card-hover` osztálya alapján, színváltással bővítve.
7. Telefonra saját direktíva (`appInView`), négy lépésben – működik.
8. Kártyák a régi minta szerint (ikon, cím, szöveg, tartalom), Bootstrap Icons.
9. A `darken()` figyelmeztetés javítása (`color.adjust`).
10. Nyitott: gépen a kártyák eltakarják az arcok egy részét.
11. iPad Air 13" fekvő módban remegtek a kártyák (Béla találta) – az én hibám: a `translateY(-4px)` levitte a kártyát a figyelt középvonalról → `scale(1.02)`.
12. Kezdőképernyő-ikonok és `manifest.webmanifest`.
13. Szabályok oldal a régi játék mintájára (üveghatású tartalomjegyzék, „Az oldal tetejére”), új `.card-glass` stílus.
14. README magyarul és angolul, külön résszel az AI-támogatásról.
15. Hiba a `RoundsService.submit()`-ban: hiányzott az `if` kapcsos zárójele, ezért a `startAiCheck` minden beküldésnél lefutott → Béla javította.
16. A lobby látványterve elfogadva (Béla: a játékosok maradjanak vízszintes `list-group`-ban, színes kerettel; a Pörgetés gomb csak annak látszódjon, aki épp pörgethet). Megvalósítás: a következő lecke.

---

## Lecke 47 – A szoba új kinézete (2026-12-23)

**Döntések:** minden lépés előtt látványterv (Béla kérése), csak elfogadás után kód. Háttér: négy játékos négy helyen és napszakban (Béla ötlete három emberrel, négy lett belőle). A játékosok maradnak vízszintes `list-group`-ban, színes kerettel (Béla). A Pörgetés gomb csak annak látszik, aki épp pörgethet (Béla).

**Amit csináltunk:**
1. Gombok összevetése a régivel (Béla kérte): a tervemből a „Szoba törlése” forduló közben hiányzott, a linket pedig mindenki látta – javítva.
2. `styles.scss`, `room.ts` (`nextSpinnerName`, `scoringOpen`, `canSpin`), `room.html`, `answer-sheet.html`, `chat.html`.
3. „Nem látszanak a korábbi válaszok” → két különböző szoba volt (helyi és éles adatbázis), nem hiba.
4. Pörgetés ablaka: telefonon a `fullscreen: 'sm'` miatt töltötte ki a képernyőt → kis, üveghatású ablak.
5. Felső kártya feljebb, áttetszőbben – annyira, hogy az arcok még látszódjanak.
6. Pontozás ablaka: új elrendezés, telefonon is oldalra görgetés nélkül.
7. Béla kérdése: mi köze a `spin-modal`-nak a pontozáshoz? → semmi; a közös üveghatás került külön osztályba (`glass-modal`).

---

## Lecke 48 – Belépés, rögzített sávok, elveszett meghívó (2026-12-23)

1. „Korábbi válaszaim” telefonra és tabletre (Béla párosítása: ország-város, fiú-lány, állat-növény, tárgy). Az én hibám: a fejléc elgörgött a listával → kikerült a görgethető részből. Gépen 5 forduló látszik (Béla kérése).
2. Belépés, felhasználónév, meghívó, „nem található” oldal új kinézete; rögzített fejléc és lábléc minden oldalon (Béla kérésére ezeket én csináltam).
3. Elveszett meghívó: a hibát a Belépés átnézésekor találtuk. `Invite` szolgáltatás (Béla) – próba: új játékos, kijelentkezett játékos, közben újratöltött oldal, meghívó nélküli belépés ✓

---

## Tudástár és CV (2026-12-23 – 12-24)

1. Új Obsidian-tudástár (`tudastar`), téma szerinti, összekötött jegyzetekkel. Béla döntése: a régi `ClaudeMemory` lezárva, az új Jupiter memóriája lesz. A folytatás a Jupiter-csatornán, átadó jegyzettel.
2. Béla észrevett egy ismeretlen regisztrálót az éles adatbázisban → 1 szoba, 1 válasz, a kódot 22 mp alatt írta be. A regisztráció nyitott, nincs teendő.
3. CV-szöveg az új játékhoz: a régi leírásból kikerült, ami már nem igaz (React, MySQL, WebRTC, videó, ranglista).
