# Ország-város – fejlesztési terv

## Munkaszabályok
- Lépésenként haladunk, lépésenként egy új fogalom.
- Kérdésnél előbb megbeszéljük, csak utána valósítjuk meg.
- Minden leckéről jegyzet (`docs/lessons/`) és naplóbejegyzés (`docs/tanulasi-naplo.md`, csak bővíthető).
- Ha valami nem érthető, megbeszéljük, csak utána haladunk tovább.
- Minden lecke végén kis saját feladat + átnézés; továbblépés csak jelzésre.
- Konkrét példákkal magyarázunk, nem hosszú szöveggel.
- GitHub-repó, leckénként tag (`lesson-NN`).
- `@/` alias az importokhoz mindenhol.

## Stack
- **Frontend:** legújabb Angular (standalone komponensek, signals, RxJS, Router, Reactive Forms), ng-bootstrap, ngx-translate (hu/en).
- **Backend:** NestJS (modulok, DI, DTO + class-validator, Guard-ok, WebSocket Gateway), TypeORM migrációkkal, PostgreSQL (helyben a közös `shared-postgresql` konténerben, saját adatbázissal és felhasználóval).
- **Node.js:** 24 LTS (`.nvmrc`).
- **Auth:** jelszó nélkül – csak e-mail + felhasználónév. Belépés: e-mailes OTP-kód vagy Google-fiók; utána Passkey (WebAuthn). JWT httpOnly cookie-ban. Levélküldés `Mailer` interfész mögött (fejlesztéskor `ConsoleMailer`, élesben tranzakciós szolgáltató vagy külön Gmail-fiók – deploy előtt döntünk). Google-belépéshez új, csak ehhez a projekthez tartozó OAuth-kliens.
- **Jogosultság:** globális `user` / `admin` + szobaszintű `host` / játékos.
- **AI-ellenőrzés:** Gemini (Google Search grounding, fizetős szint, költségkorláttal); OpenAI cserélhető tartalék, env változóval választható (`AnswerValidator` interfész).
- **Deploy:** Railway, 3 service (client, server, PostgreSQL), Dockerfile-okkal.
  - `orszagvaros.feketebela.hu` → frontend
  - `api.orszagvaros.feketebela.hu` → backend (REST + WebSocket)
  - DNS: CNAME rekordok a Rackhoston; a domain végleges (Passkey miatt).

## Játékszabályok
- Kategóriák: ország, város, fiú, lány, állat, növény, tárgy.
- A betűt a játékosok körbe haladva pörgetik; magyar többjegyű betűk (Cs, Gy, Sz…) kezelése.
- Kör vége (a host választja):
  1. amíg mindenki be nem küldte (biztonsági időkorláttal),
  2. amíg valaki le nem állítja (csak aki minden mezőt kitöltött),
  3. időre.
- A kört mindig a szerver zárja le; beküldés után nincs módosítás.
- Pontozás: egyedi jó = 1, egyező jó = 0,5, rossz/üres = 0.
- Ellenőrzés:
  1. normalizálás, kezdőbetű-ellenőrzés,
  2. DB-cache,
  3. AI-hívás az ismeretlen válaszokra,
  4. host-felülbírálás (bekerül a cache-be).
- Az érvényesség-ellenőrzés már beküldéskor elindul a háttérben; a pontszám (1 / 0,5) a kör lezárása után számolódik.
- Eredményt csak a kör lezárása után kapnak a játékosok.
- Kör lezárásakor a be nem küldött, kitöltött mezőket a szerver automatikusan beküldi.

## Korán eldöntött, átfogó szabályok
Amit mindenképp beépítünk, azt az elején rakjuk le, hogy később ne kelljen nagy átalakítás:
- **Nyelvesítés:** a kliensen az első oldal előtt; beégetett szöveg nincs. Szövegek: `client/public/i18n/hu.json`. Az `en.json` üres marad (fallback: hu); a nyelvválasztó és az angol fordítás a végén, amikor az app majdnem kész.
- **Stílus:** Bootstrap + SCSS az első oldal előtt.
- **Config/env:** a szerveren az alapok után rögtön.
- **Hibaválaszok:** a szerver hibakódot küld (pl. `AUTH_INVALID_PASSWORD`), nem szöveget; a kliens fordítja le.
- **Auth:** nem az elején (DB, modulok, DI, Guard-ok kellenek hozzá), de úgy tervezve, hogy ne kelljen átírni: globális Guard + `@Public()` jelölő a nyilvános végpontokra.

## Fejlesztési fázisok
0. **Alapok:** repó, `client/` + `server/`, dokumentáció, `.nvmrc`, `@/` alias
1. **NestJS alapok:** modul, controller, service, DI, config/env, PostgreSQL + TypeORM migrációk, DTO-validáció
2. **Angular alapok:** előbb Bootstrap + SCSS, utána ngx-translate (minden szöveg fordítási kulcsból), csak ezután az első saját oldal; komponens, signals, routing, service, HttpClient
3. **Auth:** (1) OTP-belépés ConsoleMailerrel, (2) JWT cookie, Guard, `@Public()`, (3) Google-belépés, (4) valódi levélküldés, (5) Passkey
4. **Szobák (REST):** létrehozás, csatlakozás, kilépés, lobby; majd (sorrendben): (a) szobanév (`name` oszlop, migráció; az azonosítás továbbra is a kód) ✓, (b) „Szobáim” kártya a főoldalon – minden szoba, ahol tag vagy (`GET /api/rooms/mine`, 3 kártyás rács; host → primary, többi → secondary; WebSocket után aktivitás: success / warning) ✓, (c) törlés (csak host): lobbyból ✓, a „Szobáim” listából kuka ikonnal (Bootstrap Icons + ng-bootstrap modal) később
5. **Valós idő:** WebSocket Gateway, hitelesítés, élő játékoslista, kilépés/törlés élőben, online állapot a lobbyban ✓ (Lecke 25–28). Később: a „Szobáim” aktivitás-színei (success: játszanak = `playing`, warning: nem) – a 6. fázis után; a listában a tagok és ki van online – asztali gépen egér fölé vitelre, mobilon hosszan nyomva
6. **Kör-életciklus:** pörgetés, a három kör-mód, beküldés és zárolás
7. **Ellenőrzés és pontozás:** normalizálás, cache, AI-validátor, háttér-ellenőrzés beküldéskor, host-felülbírálás, eredménytábla
7½. **Online csevegés a szobában – a deploy előtt** (döntés 2026-12-17: egy online játéknál fontosabb, mint a közös csomag): szöveges üzenetek a meglévő Socket.IO kapcsolaton.
   *A közös csomag (`shared/`, npm workspaces) később, a deploy után* – a deployt nem akadályozza; addig a kliensen minden duplikált típus fölött `// egyezzen: server/…` megjegyzés.
8. **Deploy:** `trust proxy` (a kéréskorlát a valódi IP-t lássa a Railway proxy mögött), `npm audit` átnézése, Dockerfile-ok, Railway, env változók, migráció élesben, domainek és DNS

## A kör szabályai (döntések, 2026-12-16)
- **Kör vége:** szobánként választható mód. Elsőként: magától véget ér, ha mindenki beküldte, és a host bármikor lezárhatja. Később: időre.
- **Ki pörget?** A lobby játékoslistájának sorrendjében (csatlakozási sorrend), körbe: 1. kör a host, utána a következő, a végén újra a host. Aki épp nincs bent a lobbyban, azt kihagyjuk (mintha nem is lenne) – a soron következő bent lévő jön. A pörgetőt a körnél eltároljuk (a kihagyások miatt nem számolható vissza).
- **Pörgetés:** a soron következő „Pörgetés” gomb → mindenkinél pörögnek a betűk (csak kliens-animáció) → „Stop” → a szerver sorsol (a szobában még nem volt betűt) → mindenkinél ezen áll meg → a 7 mező a betűvel előre kitöltve.
- **Körszámláló:** minden kör sorszámot kap.
- **Pontozás (7. fázis):** egyedi jó válasz 1, ismétlődő 0,5, rossz/üres 0 (mint a régi játékban).
- **Leckék:** 29 adatmodell (`rounds`, `round_answers`) ✓ · 30 pörgetés a szerveren ✓ · 31 játékfelület (pörgető gombok, betűkártya, 7 mező, újrakapcsolódás) ✓ · 32 pörgés modalban ✓ · 33 beküldés és lezárás ✓ · 34 kör megszakítása (host) ✓ → a 6. fázis kész.

## Pontozás és ellenőrzés (döntések, 2026-12-17)
- **Elnevezés a felületen:** *forduló* = egy pörgetés (kódban `round`); *kör* = amíg mindenki egyszer pörgetett (hosttól hostig).
- **Lépcsők:** (35) automatikus pontozás a forduló lezárásakor + eredménylista a válaszlap helyén → (36) a host érvénytelennek jelölhet egy választ (újraszámolás) → (37–38) **AI-ellenőrzés előrehozva, a deploy elé**: ugyanazt jelöli, mint a host, a host felülbírálhatja; egy kérés/forduló, gyorsítótár az adatbázisban → később: a teljes kör összesítője (ki volt a legjobb).
- **Ki mit lát az eredménynél (35):** a host mindenki válaszát (a 36. leckében ő jelöl érvénytelent), a többiek csak a sajátjukat – a szerver szűr. A hostnál is csak a pontozás lezárásáig (36.). Az automatikus pontozás és az eredménylista kész (35 ✓). A host érvénytelenítése és a pontozás lezárása kész (36 ✓): `overrides` (jsonb), `scored_at`; pörgetés csak lezárás után; színek: 1 success, 0,5 info, 0 secondary, érvénytelen danger. Az AI-ellenőrzés kész (37 ✓): Gemini (`gemini-3.5-flash-lite`, env-ben), `answer_checks` gyorsítótár, háttérben fut, „· AI” jelölés, a host elfogadhatja. Korlátok kész (38 ✓): legfeljebb 5 saját szoba, napi AI-korlát (`AI_DAILY_LIMIT`), kéréskorlát (`@nestjs/throttler`, belépésnél szigorúbb). Az OpenAI-tartalék elhalasztva (ha élesben gyakori a Gemini `503`). Korábbi válaszaim + host-modal kész (39 ✓). Szabályok oldal kész (40 ✓). Csevegés kész (41 ✓): adatbázis, HTTP küldés + WebSocket, lebegő, húzható, összecsukható ablak (`@angular/cdk`), olvasatlan számláló. Élesre kész kód (42 ✓): Resend (`MAIL_DRIVER`), `ServeStaticModule` élesben, `trust proxy`, `migration:run:prod`. Dockerfile + helyi éles próba kész (43 ✓). Railway kész (44 ✓): `orszagvaros-ng-production.up.railway.app`. **Élesben: https://orszagvaros.feketebela.hu (45 ✓, 2026-12-18).** Következik: teljes játékpróba két valódi fiókkal; a régi `orszagvaros.bblack57.hu`-t nem irányítjuk át; (45) `orszagvaros.feketebela.hu` CNAME. Teendő később: csak erre a domainre korlátozott Resend API-kulcs, ha több domain lesz a fiókban.
- **Automatikus szabályok:** üres / nem a betűvel kezdődik → 0 (magyarul a „C ≠ CS” szabály is), ismétlődő (kisbetűsítve, szóközök rendezve) → 0,5, egyedi → 1.
- **A játék nyelve:** a szoba `language` beállítása (`hu` / `en`, alapértelmezés `hu`) – mindenki ezen a nyelven válaszol („Egyiptom” / „Egypt”). Ettől függ: a betűlista (magyar kettős betűk / A–Z), a betű-szabály, az AI-ellenőrzés nyelve. A választó a felületen az angol fordítással jön.
- **A régi program tanulságai** (RestCountries, Nominatim, Wikidata): csak pontos egyezés, kategóriánként eltérő szigor, sok lassú kérés (rate limit, időtúllépés), hibánál „mindent elfogad”, memóriabeli gyorsítótár, rossz betű-ellenőrzés (C/CS, A/Á).

## A játékfelület (minta: a régi játék, 6. fázishoz)
- **Szoba kártya:** fejléc (Játékosok · szobanév · kód · állapot · info gomb, row/col), törzs: játékosok, lábléc: gombok (Kör indítása, Kör leállítása, Kilépés, Mégsem).
- **Betű kártya** mellette: „pörgő” betű animáció – a játékos úgy érzi, ő állítja meg, de a betűt a szerver sorsolja.
- **Jitsi videocset** alatta (MVP után).
- **7 kategória** (Ország, Város, Fiú név, Lány név, Állat, Növény, Tárgy) mezői, a kisorsolt betűvel előre kitöltve; a régiben kategóriánként „Pontozás” gomb.
- Legalul **„Kész vagyok”** gomb → beküldés, innen indul az ellenőrzés.
- Megjegyzés: a régiben a kód/állapot badge volt – itt badge nélkül.

## MVP után
Jitsi, AI elleni játék, host-átadás, „Legutóbbi szobáim”, szoba átnevezése.
- **Csevegő és videócsevegő lebegő ablakban:** összecsukható, a képernyőn bárhová húzható (Angular CDK `cdkDrag`) – helytakarékos, főleg mobilon.
- **Host jogai a tagok felett:** (a) kirúgás – a tagság törlése + WebSocket-üzenet a kirúgottnak (a kóddal visszajöhet); (b) végleges kitiltás – kitiltottak nyilvántartása (migráció), csatlakozáskor ellenőrzés.
- **Videocset (Jitsi):** a játékosok a világ bármely pontjáról, egymástól távol is játszhatnak, ezért kell. A régi játékban Béla saját Jitsi szerverét használta (a gépén, `jitsi` mappa) – beépítés előtt átnézzük.
- **Forgalomfigyelés a kitelepítés után:** látogatottság és használat folyamatos követése (ha lehet, Home Assistanton keresztül is).
- **Támogatás:** ha a használat elég nagy, adományozási lehetőség fejlesztési támogatásként.

## Később (UI)
- **Lobby dizájn finomítása (Béla: így még nem tetszik):** az „Aktuális betű” kártya esetleg kikerül a lobbyból (a pörgés már modalban van); a színekkel együtt.
- **Színek (döntés 12-16):** mint a régi játékban – kék oldalháttér, sötét kártyák (`data-bs-theme="dark"`); a 33. lecke után.
- **Lobby:** a „host” jelölése a név alatt – Béla elképzelése szerint (nyitott).
- **Megerősítő ablakok:** ng-bootstrap modal, ikonokkal (Bootstrap Icons).
- **Navbar lenyíló menü:** kisebb menüpont (`small`), esetleg info szín.
- **Kártyarács (`card-grid`) további változatai**, amikor egy oldalon tényleg ennyi kártya lesz. A kártyák fix szélességűek, a sorok középre igazodnak:
  - **3 kártya:** telefonon 1 oszlop, nagy képernyőn 3; 2 oszlopnál a 3. kártya alul, középen.
  - **4 kártya:** 1 → 2 → 4 oszlop; 3 oszlop kimarad, így közepes méreten 2-2.

## Sorrend a következő hetekre (Béla döntése, 2026-12-23)
0. **Kész (46 ✓, 2026-12-23):** logó, megosztási előnézet, kezdőképernyő-ikonok, a főoldal és a Szabályok oldal új kinézete, README (magyar, angol), éles próba.
1. **Lobby (szoba oldal) új kinézete** – kész (47 ✓), a pörgetés és a pontozás ablakával együtt.
2. **Obsidian-memória** – elkészült: `/Users/bbela/Downloads/000_BBlack-Codes/tudastar`, belépési pont az `INDEX.md`. A többi része (GitHub, Jupiter hozzáférése) a Jupiter-csatornán folytatódik. Innen csak az a feladat maradt, hogy a máshol is használható megoldások lecke végén bekerüljenek.
3. **Kör-összesítő.** ← **itt folytatjuk** (előbb terv és látványterv, utána kód)
4. **Videós csevegés** – ha ingyenes megoldás van; ha fizetős, ráér (előbb utánanézni: Jitsi feltételei).
5. **Nyelvválasztó + angol.**
6. **Tesztek** – elsőként a pontozás (`ScoringService`).
- Belépés oldalak, „Korábbi válaszaim”, rögzített fejléc és lábléc, a meghívó megőrzése belépéskor – kész (48 ✓).
- A `shared/` csomag elmarad (Béla); a duplikált típusok fölött marad a `// egyezzen:` megjegyzés.
- **Apróságok, bármikor:** a Resend API-kulcs korlátozása erre a domainre; a régi `orszagvaros.bblack57.hu`-t **nem** irányítjuk át, a webszerverrel együtt megszűnik (Béla, 2026-12-24); a Reply-To postafiókot egyelőre Béla nézi (Jupiter még nem olvas e-mailt).
- **Megfigyelés:** 2026-12-20-án egy ismeretlen, eldobhatónak tűnő e-mail-címmel valaki kipróbálta a játékot. Nem betörés, marad. Ha több ilyen lesz: eldobható címek tiltása.
