# Lecke 34 – Kör megszakítása

## Miért kell ez?
Ha a társaság menet közben abbahagyja, a host visszaállíthatja a szobát a kör előtti állapotba. Mellékesen megoldja a beragadt pörgést is (ha a pörgető pörgés közben kilép, csak ő nyomhatná meg a Stopot).

| | Kör lezárása | Megszakítás |
|---|---|---|
| A kör | `finished`, megmarad | törlődik |
| A válaszok | megmaradnak (pontozás) | törlődnek (CASCADE) |
| A betű | elhasznált | újra sorsolható |
| Utána pörget | a következő | ugyanaz |
| Mikor? | `playing` | `spinning` és `playing` |

## Szerver
```ts
// server/src/rounds/rounds.service.ts
async abort(code: string, userId: string): Promise<void> {
  const room = await this.roomsService.getForMember(code.toUpperCase(), userId);
  if (room.hostId !== userId) throw new ForbiddenException({ code: 'ROOM_HOST_ONLY' });

  const round = await this.roundsRepo.findOneBy({
    roomId: room.id,
    status: In([RoundStatus.Spinning, RoundStatus.Playing]),   // az In ide kell, nem külön ellenőrzésbe
  });
  if (!round) throw new ConflictException({ code: 'NO_ACTIVE_ROUND' });

  await this.roundsRepo.delete({ id: round.id });
  await this.roomsService.setStatus(room.id, RoomStatus.Lobby);
}

// server/src/rounds/rounds.controller.ts
@Post('current/abort')
@HttpCode(204)
async abort(@CurrentUserId() userId: string, @Param('code') code: string): Promise<void> {
  const roomCode = code.toUpperCase();
  await this.roundsService.abort(code, userId);          // await + helyes sorrend!
  this.roomsGateway.emitToRoom(roomCode, 'round:aborted');
  await this.roomsGateway.notifyUpdated(roomCode);
}
```

## Kliens
```ts
// round-api.ts
abort(code: string) { return this.http.post<void>(`/api/rooms/${code}/rounds/current/abort`, {}); }

// room.ts
protected readonly confirmingAbort = signal(false);
protected abort() { this.confirmingAbort.set(false); … this.roundApi.abort(this.code()).subscribe({ error: … }); }
// ngOnInit – a push(...)-ban
this.realtime.on('round:aborted', () => {
  this.submittedIds.set([]);
  this.roundApi.current(this.code()).subscribe((round) => this.round.set(round));   // az előző kör (vagy null)
}),
```
`room.html`: host lábléce 5 gomb (`col-md` = egyenlő részek); megerősítő alert a lobbyban **és a modalban** is (pörgés közben a modal eltakarja a lobbyt); a modal láblécében a hostnak „Kör megszakítása”.

## Hibák a próbán
- `ECONNREFUSED` a kliens proxyjában → a szerver nem futott (fordítási hiba egy bent maradt betű miatt).
- `ROOM_NOT_FOUND` + **a szerver leállt** (`exited with code 1`) → a controllerben `abort(userId, code)` (fordított sorrend) és hiányzó `await`: az elkapatlan Promise-hiba leállítja a Node.js-t; `await`-tel a NestJS elkapja → rendes HTTP-hiba.
