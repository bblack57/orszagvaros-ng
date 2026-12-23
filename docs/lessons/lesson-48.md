# Lecke 48 – Belépés új kinézete, rögzített sávok, elveszett meghívó

## Kinézet
- Belépés, felhasználónév, meghívó, „nem található” oldal: háttérkép + `.auth-card`. Gépen a kártya bal oldalon van, hogy a kép látszódjon.
- A beviteli mezők nem `form-control-sm` méretűek: az iPhone 16 px alatti mezőnél koppintáskor ráközelít az oldalra.

## Rögzített fejléc és lábléc
Az `app.html`-ben `sticky-top` és `sticky-bottom` a két komponensen. A `fixed`-del szemben a `sticky` megtartja a helyét, így a tartalom nem csúszik alá. A `.bar-blur` elmossa, ami mögöttük görög; a `scroll-margin-top` miatt a horgonyok nem ugranak a fejléc mögé.

## „Korábbi válaszaim”
`.score-row` rács: telefonon 2 oszlop, tableten 4 + 3 (12 részre osztott sor), gépen egy sor. A fejléc a görgethető részen kívül van, ezért mindig látszik. Gépen 5 forduló fér ki, a többi görgethető.

## A meghívó, ami elveszett
**Hiba:** aki belépés nélkül kattintott a meghívó linkre, belépés után a főoldalon kötött ki. A próbáknál mindkét játékos be volt lépve, ezért nem tűnt fel.

**Megoldás:** `services/invite.ts`
- `join.ts` → `save(code)`, mielőtt a Belépésre küld
- `login.ts` és `username.ts` → `nextUrl()`: ha van elmentett kód, `/join/KÓD`, különben `/`

**Miért `sessionStorage`?** A játékos átmegy a levelezőjébe a kódért, és telefonon az oldal közben újratöltődhet. Egy signal ilyenkor kiürül, a `sessionStorage` nem. A fül bezárásakor törlődik.
