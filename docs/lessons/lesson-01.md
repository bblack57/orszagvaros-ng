# Lecke 01 – NestJS alapok: modul, controller, service

## A kérés útja
```
GET /categories
 → AppModule → CategoriesModule
 → CategoriesController.findAll()   („recepciós”)
 → CategoriesService.findAll()      („szakember”)
 → ["country", ...]                 (JSON)
```

## Generálás (a `server/` mappában)
```bash
npx nest g module categories
npx nest g service categories --no-spec
npx nest g controller categories --no-spec
```
⚠️ A CLI relatív importot ír → írd át `@/`-ra:
```ts
import { CategoriesService } from '@/categories/categories.service';
```

## Module
```ts
@Module({
  providers: [CategoriesService],        // service-ek
  controllers: [CategoriesController],   // controllerek
})
export class CategoriesModule {}
```
Az `AppModule`-ban: `imports: [CategoriesModule, LettersModule]`. Ami nincs importálva, az nem létezik.

## Service
```ts
export const CATEGORIES = ['country', 'city', /* ... */] as const;
export type Category = (typeof CATEGORIES)[number]; // 'country' | 'city' | ...

@Injectable()
export class CategoriesService {
  findAll(): readonly Category[] {
    return CATEGORIES;
  }

  findOne(key: string): { key: Category } {
    const category = CATEGORIES.find((c) => c === key);
    if (!category) {
      throw new NotFoundException({ code: 'CATEGORY_NOT_FOUND' }); // 404 + hibakód
    }
    return { key: category };
  }
}
```

## Controller + DI
```ts
@Controller('categories')                 // /categories
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {} // DI

  @Get()                                  // GET /categories
  findAll() {
    return this.categoriesService.findAll();
  }

  @Get(':key')                            // GET /categories/city
  findOne(@Param('key') key: string) {
    return this.categoriesService.findOne(key);
  }
}
```
**DI:** nem írunk `new CategoriesService()`-t; a NestJS hozza létre (egy példányban) és adja át. Teszteléskor hamis service is beadható.

## Szabályok
- Logika és hibadobás a **service**-ben, nem a controllerben.
- Mindig **JSON** menjen vissza: sima string helyett objektum (`{ key: 'city' }`).
- Hibánál **kód**, nem szöveg (`CATEGORY_NOT_FOUND`) – a kliens fordítja.

## Végpontok
| Cím | Válasz |
|---|---|
| `GET /categories` | `["country", ...]` |
| `GET /categories/city` | `{"key":"city"}` |
| `GET /categories/xyz` | 404 `{"code":"CATEGORY_NOT_FOUND"}` |
| `GET /letters` | `["A", "B", ...]` |
| `GET /letters/A` | `{"key":"A"}` |
