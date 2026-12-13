# Lecke 20 – Szobák (2. rész): csatlakozás, szoba adatai, kilépés

| Végpont | Siker | Hibák |
|---|---|---|
| `POST /api/rooms/join` `{ code }` | `200` szoba | `404 ROOM_NOT_FOUND`, `409 ROOM_NOT_JOINABLE` |
| `GET /api/rooms/:code` | `200` szoba + tagok | `404`, `403 ROOM_FORBIDDEN` |
| `POST /api/rooms/:code/leave` | `204` | `404`, `409 HOST_CANNOT_LEAVE` |

## DTO – `rooms/dto/join-room.dto.ts`
```ts
@Transform(({ value }) => (typeof value === 'string' ? value.trim().toUpperCase() : value))
@Matches(/^[A-HJ-NP-Z2-9]{6}$/)      // = CODE_ALPHABET (nincs I, O, 0, 1)
code: string;
```

## Repository-k a service-ben
```ts
constructor(
  private readonly dataSource: DataSource,
  @InjectRepository(Room) private readonly roomsRepo: Repository<Room>,
  @InjectRepository(RoomMember) private readonly membersRepo: Repository<RoomMember>,
) {}
```

## join – sorrend számít
```ts
const room = await this.roomsRepo.findOneBy({ code });
if (!room) throw new NotFoundException({ code: 'ROOM_NOT_FOUND' });
if (await this.membersRepo.existsBy({ roomId: room.id, userId })) return room;   // már tag → OK
if (room.status !== RoomStatus.Lobby) throw new ConflictException({ code: 'ROOM_NOT_JOINABLE' });
await this.membersRepo.save({ roomId: room.id, userId });
```

## Szoba + tagok (relation betöltése)
```ts
const members = await this.membersRepo.find({
  where: { roomId: room.id },
  relations: { user: true },          // háttérben JOIN
  order: { joinedAt: 'ASC' },         // csatlakozási sorrend
});
if (!members.some((m) => m.userId === userId)) throw new ForbiddenException({ code: 'ROOM_FORBIDDEN' });
return { ..., members: members.map((m) => ({ id: m.user.id, username: m.user.username })) };   // e-mail NEM
```
`401` = nem vagy bejelentkezve · `403` = be vagy, de nincs jogod.

## leave
```ts
async leave(code: string, userId: string): Promise<void> {
  const room = await this.roomsRepo.findOneBy({ code });
  if (!room) throw new NotFoundException({ code: 'ROOM_NOT_FOUND' });
  if (room.hostId === userId) throw new ConflictException({ code: 'HOST_CANNOT_LEAVE' });   // törlés ELŐTT
  await this.membersRepo.delete({ roomId: room.id, userId });
}
```

## Controller
```ts
@Post('join') @HttpCode(200)
async join(@CurrentUserId() userId: string, @Body() dto: JoinRoomDto) { ... }

@Get(':code')
getOne(@CurrentUserId() userId: string, @Param('code') code: string) {
  return this.roomsService.getForMember(code.toUpperCase(), userId);
}

@Post(':code/leave') @HttpCode(204)
async leave(@CurrentUserId() userId: string, @Param('code') code: string): Promise<void> {
  await this.roomsService.leave(code.toUpperCase(), userId);
}
```
Body-ból jön → `@Body() dto`; útvonalból → `@Param('code')`.

## Próba két felhasználóval
```bash
# külön cookie-fájl felhasználónként
curl -s -c /tmp/ov-masik.txt -X POST .../api/auth/otp/verify -H "Content-Type: application/json" -d '{"email":"masik@pelda.hu","code":"..."}'
curl -i -b /tmp/ov-masik.txt -X POST .../api/rooms/join -H "Content-Type: application/json" -d '{"code":"x7vfka"}'
curl -s -b /tmp/ov-masik.txt .../api/rooms/X7VFKA
curl -i -b /tmp/ov-masik.txt -X POST .../api/rooms/X7VFKA/leave
```
