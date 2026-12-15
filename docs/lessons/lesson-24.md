# Lecke 24 – Játékoslista a lobbyban, szoba törlése

## Miért kell ez?
- A játékosok egy sorban, színekkel jobban áttekinthetők (host: zöld, többiek: kék).
- A host törölni tudja a régi vagy teszt szobáit; a tagságok az adatbázisban maguktól törlődnek (CASCADE).

## Játékoslista – `room.html`
```html
<h2 class="h6 fw-lighter">{{ 'room.players' | translate }} ({{ r.members.length }})</h2>
<ul class="list-group list-group-horizontal-sm">
  @for (m of r.members; track m.id) {
    <li class="list-group-item list-group-item-{{ m.id === r.hostId ? 'success' : 'info' }}">
      {{ m.username }}
    </li>
  }
</ul>
```
- `list-group-horizontal` nem tör sort → `-sm` / `-md` változat: kis képernyőn egymás alatt.
- Fejezetcím → `h2` (a kinézetet a `class="h6"` adja), nem `p`.
- Inline `style="border: none"` helyett `border-0`.

## Szerver
```ts
// rooms.service.ts
async remove(code: string, userId: string): Promise<void> {     // async → mindig Promise; void = nincs érték
  const room = await this.roomsRepo.findOneBy({ code });
  if (!room) throw new NotFoundException({ code: 'ROOM_NOT_FOUND' });
  if (room.hostId !== userId) throw new ForbiddenException({ code: 'ROOM_HOST_ONLY' });   // !== : NEM host → tilt
  await this.roomsRepo.delete({ id: room.id });                   // await nélkül a 204 a törlés előtt menne ki
}

// rooms.controller.ts
@Delete(':code')
@HttpCode(204)
async remove(@CurrentUserId() userId: string, @Param('code') code: string): Promise<void> {
  await this.roomsService.remove(code.toUpperCase(), userId);
}
```
Próba: Yoda → `403 ROOM_HOST_ONLY`; Béla → `204`; újra → `404`.

## Kliens
```ts
// room-api.ts – a delete második paramétere beállítás, nem törzs
remove(code: string) { return this.http.delete<void>(`/api/rooms/${code}`); }

// room.ts
protected readonly confirmingDelete = signal(false);    // boolean – a false-ból kikövetkezteti

protected remove() {
  this.roomApi.remove(this.code()).subscribe({
    next: () => this.router.navigateByUrl('/'),
    error: (err: HttpErrorResponse) => this.errorCode.set(err.error?.code ?? 'INTERNAL_ERROR'),
  });
}
```
```html
<!-- room.html – megerősítés Bootstrap alerttel (confirm() helyett) -->
@if (isHost()) {
  @if (confirmingDelete()) {
    <div class="alert alert-danger" role="alert">
      <p class="mb-3">{{ 'room.deleteConfirm' | translate }}</p>
      <div class="d-flex justify-content-between">
        <button type="button" class="btn btn-outline-secondary btn-sm" (click)="confirmingDelete.set(false)">{{ 'room.cancel' | translate }}</button>
        <button type="button" class="btn btn-danger btn-sm" (click)="remove()">{{ 'room.deleteYes' | translate }}</button>
      </div>
    </div>
  } @else {
    <button type="button" class="btn btn-outline-danger btn-sm" (click)="confirmingDelete.set(true)">{{ 'room.delete' | translate }}</button>
  }
} @else {
  <button type="button" class="btn btn-outline-danger btn-sm" (click)="leave()">{{ 'room.leave' | translate }}</button>
}
```
`hu.json`: `room.delete`, `room.deleteConfirm`, `room.cancel`, `room.deleteYes`, `errors.ROOM_HOST_ONLY`.
