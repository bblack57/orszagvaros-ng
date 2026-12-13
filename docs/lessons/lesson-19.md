# Lecke 19 – Szobák (1. rész): adatbázis és létrehozás

```
rooms                          room_members
id                             room_id ─┐  összetett
code (K7PX2M, egyedi)          user_id ─┘  elsődleges kulcs
host_id → users                joined_at
status (lobby/playing/finished)
created_at
```
Sok a sokhoz (felhasználó ↔ szoba) → külön kapcsolótábla.

## Room – `rooms/room.entity.ts`
```ts
export enum RoomStatus { Lobby = 'lobby', Playing = 'playing', Finished = 'finished' }

@Entity('rooms')
export class Room {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ length: 6, unique: true }) code: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })   // idegen kulcs → users
  @JoinColumn({ name: 'host_id' })
  host: User;                                        // teljes felhasználó (ha betöltjük)
  @Column({ name: 'host_id' }) hostId: string;      // csak az azonosító

  @Column({ type: 'enum', enum: RoomStatus, default: RoomStatus.Lobby }) status: RoomStatus;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt: Date;
}
```

## RoomMember – `rooms/room-member.entity.ts`
```ts
@Entity('room_members')
export class RoomMember {
  @PrimaryColumn({ name: 'room_id', type: 'uuid' }) roomId: string;   // két PrimaryColumn
  @PrimaryColumn({ name: 'user_id', type: 'uuid' }) userId: string;   // = összetett kulcs
  @ManyToOne(() => Room, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'room_id' }) room: Room;
  @ManyToOne(() => User, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'user_id' }) user: User;
  @CreateDateColumn({ name: 'joined_at', type: 'timestamptz' }) joinedAt: Date;
}
```

## Létrehozás tranzakcióban – `rooms.service.ts`
```ts
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';   // nincs 0/O, 1/I

async create(hostId: string): Promise<Room> {
  return this.dataSource.transaction(async (manager) => {        // mind vagy semmi
    const code = await this.generateUniqueCode(manager.getRepository(Room));
    const room = await manager.save(Room, { code, hostId });
    await manager.save(RoomMember, { roomId: room.id, userId: hostId });   // host = tag
    return room;
  });
}
```
Tranzakción belül **mindig a `manager`-en** keresztül ments.

## Végpont
```ts
@Post()                                   // 201 Created – itt tényleg létrejön valami
async create(@CurrentUserId() userId: string) {
  const room = await this.roomsService.create(userId);
  return { id: room.id, code: room.code, status: room.status };
}
```

## Ellenőrzés – JOIN
```sql
SELECT r.code, r.status, u.username, m.joined_at
FROM room_members m
JOIN rooms r ON r.id = m.room_id
JOIN users u ON u.id = m.user_id;
```

## Megjegyzés
A macOS újraindításkor üríti a `/tmp`-t → a curl cookie-fájl eltűnik → újra belépés.
