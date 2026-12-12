# Lecke 16 – Globális Guard és `@Public()`

```
Minden végpont alapból VÉDETT  →  a nyilvánosakat jelöljük: @Public()
```

## A jelölő – `src/auth/public.decorator.ts`
```ts
import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);   // „cédula” a végponton
```

## A guard olvassa – `jwt-auth.guard.ts` (a `canActivate` LEGELEJÉN)
```ts
constructor(
  private readonly jwtService: JwtService,
  private readonly reflector: Reflector,
) {}

async canActivate(context: ExecutionContext): Promise<boolean> {
  const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
    context.getHandler(),   // metóduson
    context.getClass(),     // vagy az egész controlleren
  ]);
  if (isPublic) return true;
  ... // token ellenőrzése
}
```

## Globális bekapcsolás – `auth.module.ts`
```ts
providers: [OtpService, { provide: APP_GUARD, useClass: JwtAuthGuard }],
```
`APP_GUARD` (és nem `main.ts`-ben `useGlobalGuards`) → a guard a DI része, megkapja a függőségeit.

## Jelölés
```ts
// egy végpont
@Public()
@Post('otp/request')

// egész controller
@Public()
@Controller('categories')
export class CategoriesController { ... }
```
Védett végpontra **semmit** nem kell írni (`@UseGuards` sem).

## Jelenlegi állapot
| Végpont | |
|---|---|
| `POST /api/auth/otp/request`, `otp/verify`, `logout` | nyilvános |
| `GET /api/auth/me` | védett |
| `GET /api/categories`, `/categories/:key` | nyilvános |
| `GET/POST /api/letters/...` | védett |
| `GET /api` (Hello World) | védett |

## Próba
```bash
curl -i http://localhost:3100/api/categories/city                                                       # 200
curl -i -X POST http://localhost:3100/api/letters/draw -H "Content-Type: application/json" -d '{}'      # 401
curl -i http://localhost:3100/api/letters                                                               # 401
```
