# Lecke 05 – Egységes hibaválaszok

## Cél
Előtte háromféle forma, angol szövegekkel. Utána mindig:
```json
{ "statusCode": 400, "code": "VALIDATION_FAILED", "fields": ["exclude"] }
{ "statusCode": 404, "code": "NOT_FOUND" }
{ "statusCode": 404, "code": "CATEGORY_NOT_FOUND" }
{ "statusCode": 409, "code": "NO_LETTERS_LEFT" }
{ "statusCode": 500, "code": "INTERNAL_ERROR" }
```
A kliens csak a `code`-ot fordítja le.

## 1. Validációs hiba kóddal – `main.ts`
```ts
new ValidationPipe({
  whitelist: true,
  forbidNonWhitelisted: true,
  transform: true,
  exceptionFactory: (errors) =>
    new BadRequestException({
      code: 'VALIDATION_FAILED',
      fields: errors.map((e) => e.property),   // csak a mezőnevek
    }),
}),
```

## 2. Globális hibakezelő – `src/common/filters/all-exceptions.filter.ts`
```
Controller / Service → hiba
        ↓
AllExceptionsFilter → { statusCode, code, ... }
```
```ts
@Catch()                                    // üres = minden hibát elkap
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();

    if (exception instanceof HttpException) {
      const statusCode = exception.getStatus();
      const body = exception.getResponse();
      const custom = typeof body === 'object' && body !== null && 'code' in body ? body : {};
      res.status(statusCode).json({
        statusCode,
        code: STATUS_CODES[statusCode] ?? 'ERROR',   // általános kód
        ...custom,                                   // saját kód felülírja
      });
      return;
    }

    this.logger.error(exception);                    // részletek csak a naplóba
    res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ statusCode: 500, code: 'INTERNAL_ERROR' });
  }
}
```

## 3. Bekapcsolás – `main.ts`
```ts
app.useGlobalPipes(...);
app.useGlobalFilters(new AllExceptionsFilter());
```

## Saját hiba dobása (service-ben)
```ts
throw new NotFoundException({ code: 'CATEGORY_NOT_FOUND' });
throw new ConflictException({ code: 'NO_LETTERS_LEFT' });
```

## Próbák
```bash
curl -i http://localhost:3100/xyz              # 404 NOT_FOUND
curl -i http://localhost:3100/categories/xyz   # 404 CATEGORY_NOT_FOUND
```

## Biztonsági szabály
Váratlan hiba → a kliens **csak** `INTERNAL_ERROR`-t kap; a stack trace, SQL-hiba stb. **soha** nem megy ki.

## curl röviden
| Kapcsoló | Jelentés |
|---|---|
| `-X POST` | metódus |
| `-H "..."` | fejléc |
| `-d '...'` | törzs |
| `-i` | státuszkód + fejlécek |
| `-v` | minden részlet |
