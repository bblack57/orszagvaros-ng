# Lecke 26 – WebSocket (2. rész): belépés a szobába, élő játékoslista

## Miért kell ez?
A kapcsolat megvan, de a szerver nem tudja, ki melyik lobbyt nézi. A Socket.IO „szobáiba” lépve a szerver egy egész szobának tud üzenni: Yoda csatlakozik → Béla lobbyjában frissítés nélkül megjelenik.

## Szerver
```ts
// jwt-auth.guard.ts – a canActivate legelején; a WebSocketet a handleConnection már ellenőrizte
if (context.getType() !== 'http')
  return true;
```
```ts
// rooms.gateway.ts
@WebSocketServer()
private readonly server: Server;                      // ezen át üzenünk egy szobának

constructor(
  private readonly jwtService: JwtService,
  private readonly roomsService: RoomsService,
) {}

@SubscribeMessage('room:enter')                       // ~ @Post(), csak üzenetnévvel
async enter(@ConnectedSocket() client: Socket, @MessageBody() code: unknown) {
  if (typeof code !== 'string') return;               // nincs DTO → kézi ellenőrzés
  try {
    const room = await this.roomsService.getForMember(code.toUpperCase(), client.data.userId);
    await client.join(room.code);                     // Socket.IO-szoba = a kód
    this.server.to(room.code).emit('room:updated', room);   // mindenkinek a szobában
  } catch {
    // nincs ilyen szoba, vagy nem tag: nem léptetjük be
  }
}

@SubscribeMessage('room:leave')
async leave(@ConnectedSocket() client: Socket, @MessageBody() code: unknown) {
  if (typeof code !== 'string') return;
  await client.leave(code.toUpperCase());             // csak az üzenetekről, nem a tagságról
}
```
`@ConnectedSocket()` = ki küldte; `@MessageBody()` = mit küldött.

## Kliens
```ts
// realtime.ts
emit(event: string, data?: unknown) {
  this.socket?.emit(event, data);                     // kapcsolódás közben is: a Socket.IO megvárja
}

on<T>(event: string, handler: (data: T) => void): () => void {
  this.socket?.on(event, handler);
  return () => this.socket?.off(event, handler);      // leiratkozó függvény (React: useEffect cleanup)
}
```
```ts
// room.ts
export class Room implements OnInit, OnDestroy {
  private unsubscribe?: () => void;

  ngOnInit() {
    this.realtime.connect();
    this.unsubscribe = this.realtime.on<RoomDetails>('room:updated', (room) => this.room.set(room));  // előbb figyel
    this.realtime.emit('room:enter', this.code());                                                   // aztán szól
    this.roomApi.get(this.code()).subscribe({ ... });  // marad: hibakódok + tartalék
  }

  ngOnDestroy() {                                      // az oldal elhagyásakor
    this.realtime.emit('room:leave', this.code());
    this.unsubscribe?.();
  }
}
```

## Próba
Béla a lobbyban (normál ablak), Yoda a privát ablakban csatlakozik kóddal → Béla listájában azonnal megjelenik ✓
