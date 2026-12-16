# Lecke 25 – WebSocket (1. rész): kapcsolat és hitelesítés

## Miért kell ez?
REST-ben mindig a kliens kérdez. Ha Yoda csatlakozik, Béla lobbyja csak frissítésre tudja meg. A WebSocket állandóan nyitott vonal: a szerver magától is szólhat („itt az új játékoslista”). A játékhoz (kör, betű, beküldés) ez az alap. Eszköz: **Socket.IO**.

| Lecke | Téma |
|---|---|
| 25 | kapcsolat + hitelesítés |
| 26 | belépés a szobába WebSocketen, élő játékoslista |
| 27 | REST-műveletek értesítenek (csatlakozás, kilépés, törlés) |
| 28 | online állapot, „Szobáim” aktivitás-színek |

## Szerver
```bash
npm install @nestjs/websockets@12 @nestjs/platform-socket.io@12 cookie@1
npm audit --omit=dev           # csak az élesben futó csomagok → 0
npx nest g gateway rooms --no-spec
```
- `cookie@1`: a 2-es csak ESM, és ott a `parse` neve `parseCookie`.
- A `cookie-parser` csak HTTP-kéréseken fut, a WebSocket-kapcsolaton nem.

```ts
// auth.module.ts – a JwtModule-t (benne a JwtService a kulccsal) kinyitjuk
exports: [JwtModule],
// rooms.module.ts
imports: [TypeOrmModule.forFeature([Room, RoomMember]), AuthModule],
providers: [RoomsService, RoomsGateway],
```

```ts
// rooms.gateway.ts
@WebSocketGateway()
export class RoomsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  private readonly logger = new Logger(RoomsGateway.name);
  constructor(private readonly jwtService: JwtService) {}

  async handleConnection(client: Socket) {           // a NestJS hívja kapcsolódáskor
    try {
      const cookies = parse(client.handshake.headers.cookie ?? '');   // handshake = a kapcsolódási kérés
      const token   = cookies.access_token;
      if (!token) throw new Error('No token');
      const payload = await this.jwtService.verifyAsync<{ sub: string }>(token);
      client.data.userId = payload.sub;              // kapcsolatonként megőrzött „zsák”
      this.logger.log(`Connected: ${payload.sub}`);
    } catch {
      this.logger.warn('Connection rejected');
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Disconnected: ${client.data.userId ?? '-'}`);
  }
}
```
A Guard itt nem fut → a hitelesítést a `handleConnection` végzi.

## Kliens
```bash
npm install socket.io-client
npx ng g service services/realtime
```
```json
// proxy.conf.json – a Socket.IO a /socket.io útvonalon megy (nem /api); ws: true = átváltás engedése
"/socket.io": { "target": "http://localhost:3100", "secure": false, "ws": true }
```
Proxy-változás után `ng serve` újraindítás.

```ts
// services/realtime.ts
@Injectable({ providedIn: 'root' })
export class Realtime {
  private socket: Socket | null = null;
  readonly connected = signal(false);

  connect() {
    if (this.socket) return;                         // egy kapcsolat elég
    this.socket = io();                              // cím nélkül: ugyanoda, ahonnan az oldal jött → proxy
    this.socket.on('connect', () => this.connected.set(true));
    this.socket.on('disconnect', () => this.connected.set(false));
  }

  disconnect() {
    this.socket?.disconnect();
    this.socket = null;
    this.connected.set(false);
  }
}
// room.ts – ngOnInit elején: this.realtime.connect();
```

## Próba
- Belépve, lobby megnyitása → szerver: `Connected: <userId>` ✓
- Privát ablak, belépés nélkül `/room/KÓD` → `Connection rejected`, `Disconnected: -` ✓
