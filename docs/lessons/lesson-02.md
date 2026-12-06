# Lecke 02 – Config és env

## Miért?
```
.env (helyben, NINCS a gitben)     Railway változók (élesben)
PORT=3100                    →     PORT=8080
        ↓                                 ↓
              ConfigService.get('PORT')
```
Gépenként eltérő és titkos értékek → nem a kódba, hanem környezeti változóba.

## Fájlok
| Fájl | Gitben? | Tartalom |
|---|---|---|
| `server/.env` | ❌ | valódi értékek, titkok |
| `server/.env.example` | ✅ | minta, titkok nélkül |

```
NODE_ENV=development
PORT=3100
```

## Bekötés – `app.module.ts`
```ts
import { ConfigModule } from '@nestjs/config';
import { envValidationSchema } from '@/config/env.validation';

  imports: [
    ConfigModule.forRoot({
      isGlobal: true,                        // minden modulban elérhető
      validationSchema: envValidationSchema, // induláskor ellenőriz
    }),
    // ... többi modul utána
  ],
```

## Validálás – `src/config/env.validation.ts`
```ts
import Joi from 'joi';

export const envValidationSchema = Joi.object({
  NODE_ENV: Joi.string().valid('development', 'production', 'test').default('development'),
  PORT: Joi.number().port().default(3000),
});
```
Hibás érték (`PORT=abc`) → a szerver **el sem indul**:
```
Config validation error: PORT: "PORT" must be a number
```
= **fail fast**: jobb induláskor leállni, mint menet közben furcsán elszállni.

## Használat – `main.ts`
```ts
const logger  = new Logger('Bootstrap');
const app     = await NestFactory.create(AppModule);
const config  = app.get(ConfigService);   // main.ts nem osztály → app.get()
const port    = config.get<number>('PORT', 3000);
const nodeEnv = config.get<string>('NODE_ENV');
await app.listen(port);
logger.log(`Application listening on port: ${port} ⇨ ${nodeEnv}`);
```
Osztályban (service, controller) konstruktoros DI-vel:
```ts
constructor(private readonly config: ConfigService) {}
```

## Szabályok
- Egy értéket egyszer kérünk el → változóba tesszük.
- Ha a séma alapértéket ad, nem kell „ha nincs megadva” ág a kódban.
- `npm audit fix --force` → **ne** (főverziókat cserélhet).
