# Lecke 04 – DTO és bemeneti validáció

## DTO vs. entity
| | Entity | DTO |
|---|---|---|
| Mit ír le? | DB-tábla | a kliensről érkező adat |
| Példa mező | `passwordHash` | `password` |

## Csomagok
```bash
npm install class-validator class-transformer
```

## Globális ValidationPipe – `main.ts`
```ts
app.useGlobalPipes(
  new ValidationPipe({
    whitelist: true,              // DTO-n kívüli mezők kidobása
    forbidNonWhitelisted: true,   // ... és 400-as hiba
    transform: true,              // JSON → DTO példány, típusátalakítás
  }),
);
```
```
Kérés → ValidationPipe → Controller
             ↓ hibás
        400 Bad Request
```

## DTO – `src/letters/dto/draw-letter.dto.ts`
```ts
export class DrawLetterDto {
  @IsOptional()                     // elhagyható
  @IsArray()                        // tömb legyen
  @ArrayUnique()                    // ne ismétlődjön
  @IsIn(LETTERS, { each: true })    // minden eleme létező betű
  exclude?: Letter[];
}
```

## Service
```ts
draw(exclude: readonly Letter[] = []): { key: Letter } {
  const available = LETTERS.filter((l) => !exclude.includes(l));
  if (available.length === 0) {
    throw new ConflictException({ code: 'NO_LETTERS_LEFT' });   // 409
  }
  return { key: available[randomInt(available.length)] };       // node:crypto
}
```

## Controller
```ts
@Post('draw')
@HttpCode(200)                       // POST alapból 201 („létrehoztam”)
draw(@Body() dto: DrawLetterDto) {
  return this.lettersService.draw(dto.exclude);
}
```

## Próbák
```bash
curl -X POST http://localhost:3100/letters/draw \
  -H "Content-Type: application/json" \
  -d '{"exclude":["A","B","CS"]}'
```
| Body | Válasz |
|---|---|
| `{"exclude":["A","B","CS"]}` | `{"key":"L"}` |
| `{"exclude":["A","Q"]}` | 400 – `each value in exclude must be one of ...` |
| `{"exclude":["A"],"isAdmin":true}` | 400 – `property isAdmin should not exist` |
| mind a 31 betű | 409 – `{"code":"NO_LETTERS_LEFT"}` |

## HTTP-kódok
| Kód | Mikor |
|---|---|
| 200 | OK |
| 201 | létrejött valami |
| 400 | hibás bemenet (validáció) |
| 404 | nem létezik |
| 409 | a kérés jó, de a helyzet nem engedi |
