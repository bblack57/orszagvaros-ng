# Ország-város

*[English version](README.en.md)*

Valós idejű, többjátékos szójáték böngészőben: egy kisorsolt betűre hét kategóriában (ország, város, fiú, lány, állat, növény, tárgy) kell szót írni. A válaszokat a szerver pontozza, a szavak helyességét AI ellenőrzi, a végső szó a szoba létrehozójáé.

**Kipróbálható: [orszagvaros.feketebela.hu](https://orszagvaros.feketebela.hu)** – belépés e-mailben kapott kóddal, jelszó nélkül.

![Főoldal](docs/images/fooldal.jpg)

## Mit tud?

- **Szobák** meghívó linkkel vagy kóddal, élő játékoslistával
- **Pörgetés és forduló** valós időben: a betűt a szerver sorsolja, mindenkinél egyszerre jelenik meg
- **Automatikus pontozás**, utána AI-ellenőrzés a háttérben, host-felülbírálással
- **Csevegés** a szobában: lebegő, mozgatható ablak, olvasatlan-számláló
- **Jelszó nélküli belépés** egyszer használatos e-mailes kóddal
- Telefonon, tableten és gépen is játszható, a kezdőképernyőre tehető

## Technológiák

| Réteg | Eszközök |
|---|---|
| Kliens | Angular 22 (standalone komponensek, signals), TypeScript, Bootstrap 5, SCSS, ngx-translate |
| Szerver | NestJS 12, TypeORM, Socket.IO, class-validator |
| Adatbázis | PostgreSQL, migrációkkal |
| Külső szolgáltatások | Google Gemini (szóellenőrzés), Resend (levélküldés) |
| Üzemeltetés | Docker (többlépcsős build), Railway |

## Felépítés

```mermaid
flowchart LR
  B[Böngésző<br/>Angular] -- "HTTP /api" --> S[NestJS]
  B <-- "WebSocket" --> S
  S --> DB[(PostgreSQL)]
  S -- "ismeretlen szavak" --> G[Gemini API]
  S -- "belépési kód" --> R[Resend]
```

Élesben egyetlen konténer fut: a NestJS szolgálja ki a lefordított Angular alkalmazást, az API-t és a WebSocketet is. Így egy domain van, nem kell CORS, és a süti mindenhol működik.

## Fontosabb megoldások

**A szerver dönt mindenről.** A betűt, a soron következő játékost, a forduló végét és a pontokat a szerver számolja. Aki nem host, az eredménynél csak a saját válaszait kapja meg.
→ [`rounds.service.ts`](server/src/rounds/rounds.service.ts)

**A játék nem vár az AI-ra.** A forduló végén azonnal van pontszám, a Gemini a háttérben ellenőriz, és ha végzett, a pontok frissülnek. Ha az AI nem elérhető, a játék megy tovább, és a host dönt.
→ [`ai.service.ts`](server/src/ai/ai.service.ts)

**Kézben tartott AI-költség.** Egy szót egyszer kérdezünk meg: a döntés adatbázisba kerül, nyelvenként és kategóriánként. Egy kérésben megy az összes ismeretlen szó, és napi korlát is van.

**Magyar betűszabályok.** A többjegyű betűk önállóak: „C” betűre a „Csiga” nem jó válasz.
→ [`scoring.service.ts`](server/src/rounds/scoring.service.ts)

**Biztonság.**
- A belépési kódnak csak a HMAC-SHA256 lenyomata van az adatbázisban. 10 percig él, legfeljebb 5 próbálkozással.
- A JWT `httpOnly` sütiben van, a JavaScript nem fér hozzá. A WebSocket-kapcsolat ugyanezt a tokent ellenőrzi.
- Minden végpont védett, hacsak nincs rajta `@Public()`.
- Kéréskorlát az egész API-n, a belépésnél szigorúbb.

**Cserélhető levélküldő.** A kód egy absztrakt `Mailer` osztályt ismer. Fejlesztéskor a terminálba ír, élesben a Resend küld, egy környezeti változó dönti el.
→ [`mail.module.ts`](server/src/mail/mail.module.ts)

**Hibakódok szöveg helyett.** A szerver kódot küld (például `NOT_YOUR_TURN`), a szöveget a kliens adja hozzá, így a nyelvesítés egy helyen van.

## Futtatás helyben

Kell hozzá: Node.js 24 és egy PostgreSQL adatbázis.

```bash
git clone https://github.com/bblack57/orszagvaros-ng.git
cd orszagvaros-ng

# szerver – http://localhost:3100
cd server
npm install
cp .env.example .env        # adatbázis, OTP_SECRET, JWT_SECRET (legalább 32 karakter)
npm run migration:run
npm run dev

# kliens, másik terminálban – http://localhost:4200
cd client
npm install
npm start
```

A belépési kód fejlesztéskor a szerver termináljában jelenik meg. Gemini-kulcs nélkül is működik, csak az AI-ellenőrzés marad ki.

## Mappák

```
client/    Angular alkalmazás
server/    NestJS API és WebSocket
docs/      terv, leckék, tanulási napló
```

## Ismert korlátok

- Érdemi automatizált teszt még nincs. Az első a pontozás lesz, mert az tiszta logika, külső függőség nélkül.
- Egy szerverpéldányra készült. Többhöz a Socket.IO-nak közös háttér (például Redis-adapter) kellene.
- A kliens és a szerver közös típusai kézzel vannak szinkronban.

## Tervek

Kör-összesítő, videós csevegés, nyelvválasztó és angol játéknyelv, Google-belépés és passkey.

## Hogyan készült?

Egy korábbi, React + Express alapú játékom újragondolása, amellyel az Angulart és a NestJS-t tanultam meg a gyakorlatban.

### AI-támogatással

A projekt végig AI-támogatással (Claude) készült, leckékre bontva:

- minden új funkció előtt közösen átbeszéltük a megoldást, a termékkel és a működéssel kapcsolatos döntéseket én hoztam meg;
- az AI magyarázott, kódot és lépéseket javasolt, majd átnézte a munkámat;
- a kódot lépésenként építettem be, kipróbáltam, és ami hibás volt, azt együtt javítottuk;
- a képi elemek is AI-eszközökkel készültek.

A döntések, a hibák és a javításuk végigkövethetők a [leckékben](docs/lessons/) és a commitokban.

**Fekete Béla** · [github.com/bblack57](https://github.com/bblack57)
