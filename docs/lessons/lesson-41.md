# Lecke 41 – Csevegés a szobában (lebegő, húzható, összecsukható)

## Döntések
- Az üzenetek **adatbázisba** kerülnek (`chat_messages`) – frissítés/újracsatlakozás után is megmaradnak; szobatörléskor `CASCADE`.
- **Küldés HTTP-n** (`POST /rooms/:code/messages`), **terjesztés WebSocketen** (`chat:message`) – így minden meglévő védelem működik: bejelentkezés, DTO, kéréskorlát, tagság.
- Megjelenítés `{{ }}`-vel (nem `[innerHTML]`) – a beírt HTML szövegként látszik.
- A lebegő ablak a „Később (UI)” tervből most készült el (Béla: egyszerűbb most, mint később újra) – csak frontend + `@angular/cdk`.

## Szerver
- `chat/chat-message.entity.ts`: `room`/`roomId` (CASCADE), `user`/`userId`, `text varchar(300)`, `createdAt`; `@Index(['roomId', 'createdAt'])` – az „utolsó 50” gyors (index = tárgymutató)
- `chat/dto/send-message.dto.ts`: `@Transform(trim)` → `@IsString()` → `@Length(1, 300)` (csupa szóköz = üres → 400)
- `chat/chat.service.ts`: `list()` – `DESC` + `take: 50`, majd `reverse()`; `send()` – a feladó neve a `getForMember` tagjaiból, `roomCode` vissza a kiküldéshez
- `chat/chat.controller.ts`: `@Controller('rooms/:code/messages')`, `GET`, `POST` + `@Throttle({ default: { limit: 30, ttl: 60_000 } })` + `emitToRoom(roomCode, 'chat:message', message)` – a küldőnek is eseményből jön (nem duplikálódik)
- `chat/chat.module.ts` (`RoomsModule` import) → `AppModule` (senki más nem importálja)

## Kliens
- `services/chat-api.ts`: `ChatMessage` (`createdAt: string`), `list()`, `send()`
- `components/chat`:
  - `afterRenderEffect` – a kirajzolás UTÁN fut → görgetés az aljára (`messages()` és `open()` olvasása = függőség)
  - `DestroyRef.onDestroy` – leiratkozás a komponensen belül; `connect` → újratöltés
  - `open`, `unread` (csak csukva és nem saját üzenetre nő), `toggle()`, `isMobile` (`matchMedia`)
  - `CdkDrag` a kártyán, `CdkDragHandle` a fejlécen, `[cdkDragDisabled]="isMobile"`; a fejléc gombján `(mousedown)="$event.stopPropagation()"`
  - Űrlap: `(submit)="$event.preventDefault(); send()"` – ⚠️ a `(ngSubmit)` csak `NgForm`/`[formGroup]` mellett működik; egyetlen `[formControl]`-nál a böngésző újratöltötte az oldalt
- `styles.scss`: `.chat-launcher`, `.chat-panel` – `position: fixed`, jobb alul, `z-index: 1040` (a modalok 1050+ fölötte); `display: grid; grid-template-rows: auto 1fr auto`; `> .card-body { min-height: 0 }` (különben a grid-sor a tartalomhoz nő, nem görget); telefonon teljes szélesség, `60vh`
- `room.html`: `<app-chat [code]="r.code" [myId]="myId() ?? null" />` a `@if (room(); as r)`-en belül; `room.ts` `imports`: `Chat`

## Próba ✓
curl: 201 (levágott szóközök), lista, `"   "` → 400; böngészőben: számláló, nyitás/csukás, húzás, modalok fölötte, frissítés után megmaradnak.
