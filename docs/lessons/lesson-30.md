# Lecke 30 – Pörgetés a szerveren

## Miért kell ez?
A szerver dönti el, ki pörgethet, és ő sorsolja a betűt – különben bárki csalhatna (más helyett pörget, átírja a betűt a böngészőben).

| Gomb | Kérés | Eredmény |
|---|---|---|
| „Pörgetés” | `POST /api/rooms/:code/rounds` | új kör (`spinning`) → `round:spinning` + `room:updated` · `201` |
| „Stop” | `POST /api/rooms/:code/rounds/current/stop` | betű, `playing` → `round:started` · `200` |

## Váz és modulok
```bash
npx nest g controller rounds --no-spec     # a meglévő rounds mappába, a modulba beírva
npx nest g service rounds --no-spec
```
```ts
// server/src/letters/letters.module.ts
exports: [LettersService],
// server/src/rooms/rooms.module.ts
exports: [RoomsService, RoomsGateway],
// server/src/rounds/rounds.module.ts
imports: [TypeOrmModule.forFeature([Round, RoundAnswer]), RoomsModule, LettersModule],
```
Két „export”: a TypeScript `export` a **fájlnak** mutatja meg az osztályt (mi az); a NestJS `exports` a **modulnak** adja oda a példányt (DI).

## `server/src/rooms/rooms.gateway.ts`
```ts
async onlineIds(code: string): Promise<string[]> { ... }      // már nem private

emitToRoom(code: string, event: string, data?: unknown) {      // „postás”: kézbesít, amit kap
  this.server.to(code).emit(event, data);
}
```

## `server/src/rooms/rooms.service.ts`
```ts
async setStatus(roomId: string, status: RoomStatus): Promise<void> {
  await this.roomsRepo.update(roomId, { status });             // 1. melyik sor, 2. mit írj át
}
```

## `server/src/rounds/rounds.service.ts`
```ts
constructor(
  @InjectRepository(Round) private readonly roundsRepo: Repository<Round>,
  private readonly roomsService: RoomsService,
  private readonly roomsGateway: RoomsGateway,
  private readonly lettersService: LettersService,
) {}

async spin(code: string, userId: string): Promise<Round> {
  const room = await this.roomsService.getForMember(code.toUpperCase(), userId);
  const inProgress = await this.roundsRepo.existsBy({
    roomId: room.id, status: In([RoundStatus.Spinning, RoundStatus.Playing]),   // SQL: IN (...)
  });
  if (inProgress) throw new ConflictException({ code: 'ROUND_IN_PROGRESS' });

  const spinnerId = await this.nextSpinnerId(room.id, room.code, room.members.map((m) => m.id));
  if (spinnerId !== userId) throw new ForbiddenException({ code: 'NOT_YOUR_TURN' });

  const number = (await this.roundsRepo.countBy({ roomId: room.id })) + 1;
  const round  = await this.roundsRepo.save({ roomId: room.id, number, spinnerId });
  await this.roomsService.setStatus(room.id, RoomStatus.Playing);
  return round;
}

async stop(code: string, userId: string): Promise<Round> {
  const room  = await this.roomsService.getForMember(code.toUpperCase(), userId);
  const round = await this.roundsRepo.findOneBy({ roomId: room.id, status: RoundStatus.Spinning });
  if (!round) throw new ConflictException({ code: 'NO_SPINNING_ROUND' });
  if (round.spinnerId !== userId) throw new ForbiddenException({ code: 'NOT_YOUR_TURN' });

  const used = await this.roundsRepo.find({
    where: { roomId: room.id, letter: Not(IsNull()) },   // letter IS NOT NULL
    select: { letter: true },                            // csak ez az oszlop
  });
  const { key } = this.lettersService.draw(used.map((r) => r.letter as Letter));

  round.letter = key; round.status = RoundStatus.Playing; round.startedAt = new Date();
  return this.roundsRepo.save(round);                    // van id → UPDATE
}

// a lobby sorrendjében az előző pörgető utáni első bent lévő; ha még nem volt kör: az elejéről (host)
private async nextSpinnerId(roomId: string, code: string, memberIds: string[]): Promise<string | null> {
  const onlineIds = await this.roomsGateway.onlineIds(code);
  const last  = await this.roundsRepo.findOne({ where: { roomId }, order: { number: 'DESC' } });
  const start = last ? memberIds.indexOf(last.spinnerId) + 1 : 0;
  for (let i = 0; i < memberIds.length; i++) {
    const id = memberIds[(start + i) % memberIds.length];   // % → a végéről vissza az elejére
    if (onlineIds.includes(id)) return id;
  }
  return null;
}
```

## `server/src/rounds/rounds.controller.ts`
```ts
@Controller('rooms/:code/rounds')
export class RoundsController {
  @Post()                                   // 201
  async spin(@CurrentUserId() userId: string, @Param('code') code: string) {
    const round = await this.roundsService.spin(code, userId);
    this.roomsGateway.emitToRoom(code.toUpperCase(), 'round:spinning', this.toDto(round));
    await this.roomsGateway.notifyUpdated(code.toUpperCase());     // a szoba playing lett
    return this.toDto(round);
  }

  @Post('current/stop') @HttpCode(200)
  async stop(...) { ... emitToRoom(..., 'round:started', this.toDto(round)) ... }

  private toDto(round: Round) {
    return { id: round.id, number: round.number, spinnerId: round.spinnerId, letter: round.letter, status: round.status };
  }
}
```

## Próba (Béla és Yoda bent a lobbyban, curl)
Yoda pörget → `403 NOT_YOUR_TURN` · Béla pörget → elsőre `403` (lásd lent), frissítés után `201` · Yoda stop → `403` · Béla stop → `200`, betű: **N** · újabb pörgetés → `409 ROUND_IN_PROGRESS`.

**Talált hiba:** a szerver újraindulásakor a böngésző újra kapcsolódik, de a `room:enter`-t nem küldi el újra → senki sincs „bent” → `NOT_YOUR_TURN`. Javítás: 31. lecke (újrakapcsolódáskor újra belépés).
