# Lecke 21 – Szobák a kliensen: létrehozás, lobby, csatlakozás

## Miért kell ez?
A szerveren már vannak szoba-végpontok (Lecke 19–20). Most a kliens is használja őket: szobát hozunk létre, megnézzük a lobbyt, és meghívó linkkel vagy kóddal csatlakozunk.

## RoomApi – `services/room-api.ts`
```ts
export type RoomStatus = 'lobby' | 'playing' | 'finished';
export interface RoomSummary { id: string; code: string; hostId: string; status: RoomStatus; }
export interface RoomMember  { id: string; username: string | null; }
export interface RoomDetails extends RoomSummary { members: RoomMember[]; }

create()            { return this.http.post<RoomSummary>('/api/rooms', {}); }
join(code: string)  { return this.http.post<RoomSummary>('/api/rooms/join', { code }); }
get(code: string)   { return this.http.get<RoomDetails>(`/api/rooms/${code}`); }
leave(code: string) { return this.http.post<void>(`/api/rooms/${code}/leave`, {}); }
```

## Útvonal-paraméter → input
```ts
// app.config.ts
provideRouter(routes, withComponentInputBinding())
// app.routes.ts
{ path: 'room/:code', component: Room },
{ path: 'join/:code', component: Join },
// komponens
readonly code = input.required<string>();   // az URL-ből jön; ngOnInit-ben már ki van töltve
```

## Lobby – `pages/room`
- `room`, `errorCode`, `copied` signal; `inviteLink`, `isHost` computed.
- Meghívó link: `` `${location.origin}/join/${this.code()}` `` + másolás `navigator.clipboard.writeText`.
- Kilépés gomb csak nem-hostnak.
- Sablon: `@if (room(); as r)` / `@else if (errorCode())` / `@else` (betöltés).

## Csatlakozás linkkel – `pages/join`
```ts
ngOnInit() {
  if (!this.auth.isLoggedIn()) { this.router.navigateByUrl('/login'); return; }
  this.roomApi.join(this.code()).subscribe({
    next:  (room) => this.router.navigate(['/room', room.code]),
    error: (err)  => this.errorCode.set(err.error?.code ?? 'INTERNAL_ERROR'),
  });
}
```

## Versenyhelyzet: `loadMe` az indulás előtt
A `/join` link beillesztésekor a `Join.ngOnInit` hamarabb futott, mint ahogy a `/api/auth/me` válasza megjött → „nincs belépve” → `/login`.
```ts
// auth.ts – Observable-t ad vissza, hibánál null
loadMe() {
  return this.http.get<CurrentUser>('/api/auth/me').pipe(
    tap((user) => this.user.set(user)),
    catchError(() => { this.user.set(null); return of(null); }),
  );
}
// app.config.ts – az Angular megvárja, mielőtt az első oldal elindul
provideAppInitializer(() => inject(Auth).loadMe()),
```

## Csatlakozás kóddal – főoldal
```ts
protected readonly joinCode = new FormControl('', { nonNullable: true });   // egymezős űrlap, FormBuilder nélkül

protected joinRoom() {
  const code = this.joinCode.value.trim().toUpperCase();   // "  j73r44 " → "J73R44"
  if (code === '') return;
  this.router.navigateByUrl(`/join/${code}`);              // a csatlakozást a Join oldal végzi
}
```
- `imports: [..., ReactiveFormsModule]` – a `[formControl]` miatt kell (metódushívás `(click)`-ből nem igényli).
- `loading` csak szerverhívásnál kell; a `joinRoom()` csak átirányít.
- Sablon: `input-group input-group-sm`, `[formControl]="joinCode"`, `[attr.aria-label]="'…' | translate"`, gomb `[disabled]="!joinCode.value"`.

## Fix szélességű kártyarács – `styles.scss`
```scss
.card-grid {
  display: grid;
  grid-template-columns: 336px;          // telefonon 1 oszlop
  gap: 1.5rem;                           // 2 × 336 + 24 = 696 = a container belső szélessége tableten
  justify-content: center;
}
@media (min-width: 768px) {
  .card-grid { grid-template-columns: repeat(2, 336px); }
}
```
- `minmax(16rem, 1fr)` → a kártya nyúlik; fix méret → fix oszlopszélesség.
- A grid sorait balról tölti; középre igazított utolsó kártya és 2-2 elrendezés csak saját szabállyal (3 és 4 kártyás változat: `terv.md`, „Később (UI)”).
- Kártyán belül: `row g-2` + `col-12` → gomb és kódmező egymás alatt, flex nélkül.

## Próba két felhasználóval
Második felhasználó **privát ablakban** (`Cmd+Shift+N`) – egy sima új ablak ugyanazt a cookie-t használja.
- üres mező → „Csatlakozás” letiltva ✓
- kisbetűs kód szóközzel → lobby, Béla (host) + Yoda ✓
- `AAAAAA` → „Nincs ilyen szoba. Ellenőrizd a kódot.” ✓
