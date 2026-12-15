# Lecke 23 – Navbar és „Szobáim” kártya

## Miért kell ez?
- A navbaron egy „Főoldal” link egyértelműbb, mint a márkanév.
- A „Szobáim” kártyán látod az összes szobát, ahol tag vagy (a sajátjaidat is), és egy kattintással bent vagy a lobbyban.

## Navbar – `components/header`
```html
<nav class="navbar navbar-expand bg-primary" data-bs-theme="dark">
  ...
  <a class="nav-link" routerLink="/" routerLinkActive="active"
     ariaCurrentWhenActive="page" [routerLinkActiveOptions]="{ exact: true }">
    {{ 'nav.home' | translate }}
  </a>
  ...
  <li class="nav-item" ngbDropdown>
    <button type="button" class="nav-link" ngbDropdownToggle>
      {{ 'nav.greeting' | translate: { username: user.username ?? user.email } }}
    </button>
    <div ngbDropdownMenu class="dropdown-menu-end" data-bs-theme="light">
      <button type="button" ngbDropdownItem (click)="auth.logout()">{{ 'auth.logout' | translate }}</button>
    </div>
  </li>
</nav>
```
```ts
imports: [RouterLink, RouterLinkActive, TranslatePipe,
          NgbDropdown, NgbDropdownToggle, NgbDropdownMenu, NgbDropdownItem],
```
- `href="#"` nem az Angular útválasztója → `routerLink`.
- `routerLinkActive` + `exact: true`: csak a pontos `/`-en aktív (a `/` minden útvonal eleje).
- `data-bs-toggle="dropdown"` a Bootstrap JS-ét kéri (nincs betöltve) → ng-bootstrap `ngbDropdown`.
- Navbarban az ng-bootstrap nem pozicionál → `dropdown-menu-end`; `navbar-expand` nélkül a menük „mobil” módban egymás alá kerülnek.
- `data-bs-theme` öröklődik → a menün `light`.
- `hu.json`: `"greeting": "Szia, {{username}}!"` – a `translate` pipe paraméter-objektumot kap.

## Szerver
```ts
// rooms.service.ts – a tagságokból indulunk, a szobát JOIN-oljuk
async findForMember(userId: string) {
  const memberships = await this.membersRepo.find({
    where: { userId },
    relations: { room: true },
    order: { joinedAt: 'DESC' },
  });
  return memberships.map((m) => ({
    id: m.room.id, code: m.room.code, name: m.room.name, status: m.room.status, hostId: m.room.hostId,
  }));
}

// rooms.controller.ts – a ':code' ELÉ, különben a 'mine' kódnak számít
@Get('mine')
mine(@CurrentUserId() userId: string) {
  return this.roomsService.findForMember(userId);
}
```
A `create` és a `join` válaszában is van `hostId` → minden szobaösszegzés egyforma.
`@Get('mine')` = URL; `mine(...)` = metódusnév (lehetne más is, de így olvasható).

## Kliens
```ts
// room-api.ts – hostId a RoomSummary-ben; GET-nek nincs törzse, a szerver a cookie-ból tudja, ki vagy
mine() { return this.http.get<RoomSummary[]>('/api/rooms/mine'); }

// home.ts
export class Home implements OnInit {
  protected readonly auth = inject(Auth);                      // a sablon is használja
  protected readonly myRooms = signal<RoomSummary[]>([]);       // üres tömbnél a típust meg kell adni

  ngOnInit() {                                                  // public – az Angular hívja
    if (!this.auth.isLoggedIn()) return;
    this.roomApi.mine().subscribe({ next: (rooms) => this.myRooms.set(rooms) });
  }

  // WebSocket után: ha játszanak benne → 'success', ha nem → 'warning'
  protected roomColor(room: RoomSummary): string {
    return room.hostId === this.auth.user()?.id ? 'primary' : 'secondary';
  }
}
```
```html
<div class="card h-100">
  <div class="card-body d-flex flex-column">
    <h2 class="card-title h5">{{ 'home.cards.myRooms.title' | translate }}</h2>
    @if (!auth.isLoggedIn()) { ...loginHint... }
    @else if (myRooms().length === 0) { ...empty... }
    @else {
      <div class="list-group card-scroll">
        @for (r of myRooms(); track r.id) {
          <a class="list-group-item list-group-item-action list-group-item-{{ roomColor(r) }}"
             [routerLink]="['/room', r.code]">{{ r.name ?? r.code }}</a>
        }
      </div>
    }
  </div>
</div>
```
- `ngOnInit`: egyszer fut, amikor a komponens kész és az inputjai megvannak (React: `useEffect(..., [])`).
- Observable: később érkező érték; a kérés csak `.subscribe()`-ra indul.
- `hu.json` kulcs = a beágyazás útja: `home` → `cards` → `myRooms` → `home.cards.myRooms.title`.

## Rács – `styles.scss`
```scss
.card-grid { ... grid-auto-rows: 1fr; }        // minden sor egyforma magas
.card-scroll { flex: 1 1 0; min-height: 0; overflow-y: auto; }   // kitölti a maradékot, görgethető

@media (min-width: 768px) {                    // 2 oszlop: a 3. kártya teljes sor, középen
  .card-grid-3 > :nth-child(3) { grid-column: 1 / -1; justify-self: center; width: 336px; }
}
@media (min-width: 1200px) {                   // 3 × 336 + 2 × 24 = 1056 → csak itt fér ki
  .card-grid-3 { grid-template-columns: repeat(3, 336px); }
  .card-grid-3 > :nth-child(3) { grid-column: auto; }
}
```
Az `overflow: hidden` az egész oldalra nem jó: eltakarja a hibát, levághat tartalmat, elronthatja a görgetést.
