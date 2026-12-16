# Lecke 27 – WebSocket (3. rész): kilépés és törlés élőben

## Miért kell ez?
Eddig csak a lobbyba belépés frissített élőben. Kilépés és törlés után a szervernek is szólnia kell a szobának: Yoda kilép → eltűnik Béla listájából; Béla törli a szobát → mindenki a főoldalra kerül.

## Szerver
```ts
// rooms.service.ts – betöltés és jogosultság külön
async getDetails(code: string) {           // NINCS tagság-ellenőrzés → csak belső használatra
  const room = await this.roomsRepo.findOneBy({ code });
  if (!room) throw new NotFoundException({ code: 'ROOM_NOT_FOUND' });
  const members = await this.membersRepo.find({
    where: { roomId: room.id }, relations: { user: true }, order: { joinedAt: 'ASC' },
  });
  return { id: room.id, code: room.code, name: room.name, status: room.status, hostId: room.hostId,
           members: members.map((m) => ({ id: m.user.id, username: m.user.username })) };
}

async getForMember(code: string, userId: string) {   // felhasználói kéréshez mindig ez
  const details = await this.getDetails(code);
  if (!details.members.some((m) => m.id === userId))
    throw new ForbiddenException({ code: 'ROOM_FORBIDDEN' });
  return details;
}
```
```ts
// rooms.gateway.ts – nem @SubscribeMessage: a controller hívja
async notifyUpdated(code: string) {
  const room = await this.roomsService.getDetails(code);
  this.server.to(room.code).emit('room:updated', room);
}

notifyDeleted(code: string) {              // a szoba már nincs meg → nincs getDetails
  this.server.to(code).emit('room:deleted');
}
```
```ts
// rooms.controller.ts – az értesítés mindig a művelet UTÁN
constructor(private readonly roomsService: RoomsService, private readonly roomsGateway: RoomsGateway) {}

// join:   await this.roomsGateway.notifyUpdated(room.code);
// leave:  await this.roomsService.leave(...);  await this.roomsGateway.notifyUpdated(code.toUpperCase());
// remove: await this.roomsService.remove(...); this.roomsGateway.notifyDeleted(code.toUpperCase());
```
A service nem tud a WebSocketről (csak adat és szabály); az értesítést a controller indítja.

## Kliens
```ts
// room.ts
private readonly unsubscribers: (() => void)[] = [];   // függvények tömbje

// ngOnInit
this.unsubscribers.push(
  this.realtime.on<RoomDetails>('room:updated', (room) => this.room.set(room)),
  this.realtime.on('room:deleted', () => this.router.navigateByUrl('/')),
);

// ngOnDestroy
this.unsubscribers.forEach((off) => off());
```

## Próba
- Yoda kilép → Béla listájából frissítés nélkül eltűnik ✓
- Béla törli a szobát → Béla és Yoda is a főoldalra kerül, a „Szobáim”-ból eltűnik ✓
