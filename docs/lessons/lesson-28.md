# Lecke 28 – WebSocket (4. rész): ki van online a lobbyban

## Miért kell ez?
A lobby mindenkit mutat, aki tag, de nem látszott, ki van épp bent. Kör indítása előtt a hostnak ez kell. Aki tag, de nincs bent, halványan látszik (`opacity-50`).

A WebSocketnél a **Gateway a recepció** (üzeneteket fogad, nem URL-eket) – ezért a controllerhez most nem kellett nyúlni.

## Szerver – `server/src/rooms/rooms.gateway.ts`
```ts
// ki van bent? – a Socket.IO tudja; Set = minden érték csak egyszer (két fül = egy ember)
private async onlineIds(code: string): Promise<string[]> {
  const sockets = await this.server.in(code).fetchSockets();
  return [...new Set(sockets.map((s) => s.data.userId as string))];
}

// egy helyen áll össze az üzenet; { ...room, onlineIds } = ÚJ objektum (másolat + új mező)
async notifyUpdated(code: string) {
  const room = await this.roomsService.getDetails(code);
  const onlineIds = await this.onlineIds(room.code);
  this.server.to(room.code).emit('room:updated', { ...room, onlineIds });
}

// enter – a try blokkban
const room = await this.roomsService.getForMember(code.toUpperCase(), client.data.userId);   // tagság!
await client.join(room.code);
client.data.roomCode = room.code;                    // bontáskor innen tudjuk, kinek szóljunk
await this.notifyUpdated(room.code);

// leave
const roomCode = code.toUpperCase();
await client.leave(roomCode);
client.data.roomCode = undefined;
await this.notifyUpdated(roomCode).catch(() => {});  // ha a szobát közben törölték: nincs kinek szólni

// ablak bezárása: nincs room:leave, csak bontás
async handleDisconnect(client: Socket) {
  this.logger.log(`Disconnected: ${client.data.userId ?? '-'}`);
  const roomCode = client.data.roomCode;
  if (roomCode) await this.notifyUpdated(roomCode).catch(() => {});
}
```
- `...` kétféle: `{ ...obj }` objektumot másol; függvényhívásban / `[ ... ]` között elemeket terít ki (objektumot nem lehet → „must have a [Symbol.iterator]” hiba).
- `.catch(() => {})` = rövid, üres `try/catch` egy Promise-ra.

## Kliens
```ts
// client/src/app/services/room-api.ts – opcionális: a REST-es get nem küldi, csak a WebSocket
export interface RoomDetails extends RoomSummary {
  members: RoomMember[];
  onlineIds?: string[];
}
```
```html
<!-- client/src/app/pages/room/room.html – csak akkor halványít, ha az online lista már megjött -->
<li class="list-group-item list-group-item-{{ m.id === r.hostId ? 'success' : 'info' }} {{ r.onlineIds && !r.onlineIds.includes(m.id) ? 'opacity-50' : '' }}">
```

## Próba
Béla és Yoda a lobbyban → Yoda bezárja az ablakot → Béla listájában frissítés nélkül elhalványul ✓
