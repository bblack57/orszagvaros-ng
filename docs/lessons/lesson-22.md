# Lecke 22 – Szobanév, Bootswatch téma

## Miért kell ez?
Ha több szobád van, a `J73R44` kódból nem derül ki, melyik melyik. Egy név („Pénteki család”) rögtön megmondja. A szobát továbbra is a kód azonosítja; a név nem kötelező.

## Link másolása gomb (lobby)
```html
@if (isHost()) {
  <button type="button" class="btn btn-outline-primary btn-sm mb-3" (click)="copyLink()">
    {{ (copied() ? 'room.copied' : 'room.copy') | translate }}
  </button>
}
```

## Szerver
```ts
// room.entity.ts – nem unique: a név nem azonosító
@Column({ type: 'varchar', length: 40, nullable: true })
name: string | null;
```
```bash
npm run migration:generate -- src/migrations/AddRoomName   # beszédes név – örökre megmarad
npm run migration:run
```
```ts
// dto/create-room.dto.ts
@Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))   // nagybetűsítés NEM
@IsString()
@IsOptional()          // hiányozhat
@MaxLength(40)
name?: string;

// rooms.service.ts
async create(hostId: string, name?: string): Promise<Room> {
  ...
  const room = await manager.save(Room, { code, hostId, name: name || null });   // '' → null
}

// rooms.controller.ts – a meglévő végpont bővül, nem új
@Post()
async create(@CurrentUserId() userId: string, @Body() dto: CreateRoomDto) {
  const room = await this.roomsService.create(userId, dto.name);
  return { id: room.id, code: room.code, name: room.name, status: room.status };
}
```
A `join` válasza és a `getForMember` is visszaadja a `name`-et.

Próba: névvel → `201`; `{}` → `null`; `"   "` → `null`; `GET /api/rooms/:code` → név is.

## Kliens
```ts
// room-api.ts
export interface RoomSummary { id: string; code: string; name: string | null; status: RoomStatus; }
create(name?: string) { return this.http.post<RoomSummary>('/api/rooms', { name }); }
```
Paraméter nélkül a `name` a böngésző elavult `window.name`-jére mutatna (VS Code: áthúzva).

```ts
// home.ts
protected readonly roomName = new FormControl('', { nonNullable: true });
this.roomApi.create(this.roomName.value).subscribe({
  next: (room) => this.router.navigate(['/room', room.code]),   // a név NEM az URL része
  ...
});
```
```html
<!-- home.html – egy gomb: a „Szoba létrehozása” a névmező mellé költözött -->
<div class="input-group input-group-sm">
  <input type="text" maxlength="40" class="form-control" [formControl]="roomName"
         [attr.aria-label]="'home.cards.play.namePlaceholder' | translate"
         placeholder="{{ 'home.cards.play.namePlaceholder' | translate }}">
  <button type="button" class="btn btn-primary btn-sm" (click)="createRoom()" [disabled]="loading()">
    {{ 'home.cards.play.create' | translate }}
  </button>
</div>

<!-- room.html – ?? : ha null, a jobb oldal; a zárójel a pipe miatt kell -->
<h1 class="mb-1">{{ r.name ?? ('room.title' | translate) }}</h1>
<p class="text-body-secondary mb-3">{{ 'room.code' | translate }}: {{ r.code }}</p>
```
Minden oldalon (útvonalon) egy `h1` – az az oldal fő címe.

## Bootswatch téma (Spacelab)
```bash
npm install bootswatch@5.3        # a Bootstrap 5.3-hoz illő verzió (a letöltött CSS v6 alfa volt)
```
```scss
// styles.scss
$web-font-path: false;            // Google Fonts kikapcsolva (Angular-hiba + adatvédelem)
@import 'bootswatch/dist/spacelab/variables';
@import 'bootstrap/scss/bootstrap';
@import 'bootswatch/dist/spacelab/bootswatch';
```
```json
// angular.json → build.options
"stylePreprocessorOptions": { "sass": { "silenceDeprecations": ["import"] } }
```
`angular.json` változás után az `ng serve`-et újra kell indítani.
