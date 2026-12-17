# Játékszabályok – jóváhagyott szöveg (2026-12-17)

A 39. leckében kerül az oldalra (`hu.json` → `rules`), a régi játék megjelenítése szerint: tartalomjegyzék kártya + szakaszok, horgonylinkekkel.

## Mi ez a játék?
Az „Ország-város” gyors szópárbaj: egy kisorsolt betűre kell minél több helyes szót írni különböző kategóriákba.

## Mire van szükség?
- Egy szoba – aki létrehozza, az a **host**.
- A többiek a szoba kódjával vagy a meghívó linkkel csatlakoznak.
- Egy játékosnak legfeljebb 5 saját szobája lehet.

## Kategóriák
Ország, Város, Fiú keresztnév, Lány keresztnév, Állat, Növény, Tárgy.

## Betűk
- A játékosok a csatlakozás sorrendjében, egymás után pörgetnek, a host kezd. Aki épp nincs bent a szobában, azt a játék kihagyja.
- A többjegyű betűk (Cs, Dz, Dzs, Gy, Ly, Ny, Sz, Ty, Zs) **önálló betűnek** számítanak: „C” betűre a „Csiga” nem jó.
- Egy betű egy szobában csak egyszer jöhet ki.

## Forduló és kör
- **Forduló:** egy pörgetés és a hozzá tartozó válaszok.
- **Kör:** amíg mindenki egyszer pörgetett (a hosttól a hostig).

## Hogyan megy egy forduló?
1. A soron következő játékos megnyomja a **Pörgetés** gombot – mindenkinél pörögnek a betűk.
2. Ő megnyomja a **Stop** gombot – a szerver kisorsolja a betűt.
3. Mindenki kitölti a 7 mezőt (a betűvel előre kitöltve).
4. **Kész vagyok** – beküldöd a válaszaidat.
5. A forduló véget ér, ha mindenki beküldte, vagy ha a host lezárja (a be nem küldött válaszok ilyenkor automatikusan beküldődnek).
6. A host meg is szakíthatja a fordulót: a válaszok elvesznek, ugyanaz a játékos pörget újra.

## Mitől helyes egy válasz?
- **Jó betűvel kezdődik** (a kis- és nagybetű nem számít).
- **Létező szó, és illik a kategóriába** – a „Lepke” országnak nem jó.
- **A játék nyelvén van** – magyar játékban az „Egyiptom” jó, az „Egypt” nem.
- **Helyesen van leírva** – elírt vagy kitalált szó nem jó.

## Ki ellenőriz?
1. **A gép** azonnal: a kezdőbetűt, és kiszámolja a pontokat.
2. **A mesterséges intelligencia** néhány másodperc alatt: létezik-e a szó, illik-e a kategóriába. Az elutasított válasz piros lesz, „AI” jelöléssel.
3. **A host** dönt véglegesen: bármelyik választ elfogadhatja vagy elutasíthatja, majd a **Pontozás lezárása** gombbal véglegesíti az eredményt. A következő pörgetés csak ezután jöhet.

Ha az AI épp nem érhető el, a játék megy tovább – ilyenkor a host dönt.

## Pontozás
- **1 pont** – helyes és egyedi válasz.
- **0,5 pont** – helyes, de más is ugyanezt írta.
- **0 pont** – rossz betű, üres, nem létező vagy elutasított válasz.

## Példák (betű: „M”)
- „Magyarország” (ország) → **1 pont**
- „Madrid” (város), ha más is ezt írta → **0,5 pont**
- „Lepke” (ország) → **0 pont** – rossz betű, és nem is ország
- „Mxyz” (állat) → **0 pont** – az AI elutasítja

## Tippek
- Rövid, ismert szavakat írj („macska”, ne „házi cica”).
- Ha sok az egyezés, próbálj egyedibbet írni.
