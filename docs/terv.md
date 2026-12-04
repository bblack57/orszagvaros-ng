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
- **Backend:** NestJS (modulok, DI, DTO + class-validator, Guard-ok, WebSocket Gateway), TypeORM migrációkkal, MySQL.
- **Node.js:** 24 LTS (`.nvmrc`).
- **Auth:** jelszó + JWT httpOnly cookie-ban, utána Passkey (WebAuthn).
- **AI-ellenőrzés:** Gemini (Google Search grounding, fizetős szint, költségkorláttal); OpenAI cserélhető tartalék, env változóval választható (`AnswerValidator` interfész).
- **Deploy:** Railway, 3 service (client, server, MySQL), Dockerfile-okkal.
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

## Fejlesztési fázisok
0. **Alapok:** repó, `client/` + `server/`, dokumentáció, `.nvmrc`, `@/` alias
1. **NestJS alapok:** modul, controller, service, DI, config/env, MySQL + TypeORM migrációk, DTO-validáció
2. **Angular alapok:** komponens, signals, routing, service, HttpClient, ng-bootstrap, ngx-translate
3. **Auth:** regisztráció, belépés, JWT cookie, Guard + interceptor, utána Passkey
4. **Szobák (REST):** létrehozás, csatlakozás, kilépés, törlés (csak host), lobby
5. **Valós idő:** WebSocket Gateway, élő szobaállapot, játékoslista
6. **Kör-életciklus:** pörgetés, a három kör-mód, beküldés és zárolás
7. **Ellenőrzés és pontozás:** normalizálás, cache, AI-validátor, háttér-ellenőrzés beküldéskor, host-felülbírálás, eredménytábla
8. **Deploy:** Dockerfile-ok, Railway, env változók, migráció élesben, domainek és DNS

## MVP után
Jitsi, AI elleni játék, host-átadás, „Legutóbbi szobáim”.
