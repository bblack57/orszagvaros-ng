# Lecke 47 – A szoba (lobby) új kinézete

## Ami készült
- Háttérkép (`room-bg.jpg`), üveghatású kártyák: `.room-page .card`.
- Két állapot: várakozáskor a kártyák lejjebb kezdődnek (`[class.room-waiting]`), forduló közben felcsúsznak.
- Játékosok vízszintes `list-group`-ban: zöld keret = host, kék = bent van, szürke = nincs bent, ✓ = beküldte.
- Csak az a gomb látszik, amelyik épp használható.
- A pörgetés és a pontozás ablaka is ebben a stílusban.

## Miért `computed`?
```ts
protected readonly canSpin = computed(() => {
  const status = this.round()?.status;
  return this.isMyTurn() && !this.scoringOpen() && status !== 'spinning' && status !== 'playing';
});
```
Magától újraszámolódik, ha valamelyik signal változik. A sablonban `@if (canSpin())` → a gomb megjelenik vagy eltűnik. Régen a gomb akkor is élt, amikor a host még pontozott, és a szerver hibát adott vissza.

## Közös és egyedi stílus szétválasztása
- `glass-modal`: üveghatás – minden felugró ablak megkapja.
- `spin-modal`: csak a pörgetés kis mérete és helye.
- `windowClass: 'glass-modal spin-modal'` – egy ablak több osztályt is kaphat.

A felugró ablak az oldal végére kerül, a `.room-page`-en kívülre, ezért kell neki saját osztály.

## Egy sablon, három elrendezés (pontozás)
`.score-row` (CSS grid): telefonon 2, tableten 4 oszlop, gépen (≥ 1200 px) egy sor. A nevet és a pontszámot kis képernyőn az `order` hozza előre. A kategória neve vagy a fejlécben (`d-none d-xl-grid`), vagy a válaszon (`d-xl-none`) látszik.

## Apróság, ami számít
`ngbAutofocus` az ablak címén: alapból az első gomb lenne kijelölve, és egy véletlen Enter lezárná a pontozást vagy elindítaná a megszakítást.
