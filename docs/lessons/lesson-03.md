# Lecke 03 – PostgreSQL + TypeORM + migráció

## Adatbázis helyben
Közös konténer (`shared-postgresql`), de **saját** felhasználó és adatbázis:
```bash
docker exec -it shared-postgresql psql -U bblack57 -d postgres
```
```sql
CREATE ROLE orszagvaros WITH LOGIN;
\password orszagvaros          -- jelszó bekérése (nem marad a shell-előzményekben)
CREATE DATABASE orszagvaros OWNER orszagvaros;
\q
```
Miért? Ha kiszivárog a `.env`, csak ez az egy adatbázis érhető el.

## `.env`
```
DB_HOST=localhost        # a NestJS a gépen fut, nem Dockerben
DB_PORT=5432
DB_USER=orszagvaros
DB_PASSWORD=...          # openssl rand -hex 16
DB_NAME=orszagvaros
```
Joi: `DB_HOST/USER/PASSWORD/NAME` → `required()`, `DB_PORT` → `default(5432)`.

⚠️ A `npm run dev` figyelő mód a `.env`-et **nem** figyeli → kézi újraindítás.
⚠️ Új terminálban: `nvm use`!

## Bekötés – `app.module.ts`
```ts
TypeOrmModule.forRootAsync({
  inject: [ConfigService],                 // DI függvénybe
  useFactory: (config: ConfigService) => ({
    type: 'postgres',
    host: config.get<string>('DB_HOST'),
    port: config.get<number>('DB_PORT'),
    username: config.get<string>('DB_USER'),
    password: config.get<string>('DB_PASSWORD'),
    database: config.get<string>('DB_NAME'),
    autoLoadEntities: true,                // entity-k a modulokból
    synchronize: false,                    // SOHA true! → migráció
  }),
}),
```
`forRootAsync`, mert meg kell várni a `ConfigModule`-t.

## Entity – `src/users/user.entity.ts`
```ts
@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ length: 32, unique: true }) username: string;
  @Column({ length: 255, unique: true }) email: string;
  @Column({ name: 'password_hash' }) passwordHash: string;   // kód: camelCase, DB: snake_case
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }) updatedAt: Date;
}
```
Modulban: `imports: [TypeOrmModule.forFeature([User])]`.

## TypeORM CLI – `src/config/data-source.ts`
A CLI a NestJS-en **kívül** fut → `process.env`-ből olvas:
```ts
export default new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT ?? 5432),
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  entities: [__dirname + '/../**/*.entity{.ts,.js}'],
  migrations: [__dirname + '/../migrations/*{.ts,.js}'],
});
```

## Scriptek
```json
"typeorm": "node --env-file-if-exists=.env -r ts-node/register -r tsconfig-paths/register ./node_modules/typeorm/cli.js -d src/config/data-source.ts",
"migration:generate": "npm run typeorm -- migration:generate",
"migration:run": "npm run typeorm -- migration:run",
"migration:revert": "npm run typeorm -- migration:revert",
```

## Migráció életciklusa
| Parancs | Mit csinál |
|---|---|
| `npm run migration:generate -- src/migrations/Nev` | entity ↔ DB különbségből `up`/`down` |
| `npm run migration:run` | lefuttatja az újakat (tranzakcióban) |
| `npm run migration:revert` | az utolsót visszavonja (`down`) |
| `npm run typeorm -- migration:show` | állapot: `[X]` = lefutott |

A `migrations` táblában tartja nyilván, mi futott már le.

## Ellenőrzés
```bash
docker exec -it shared-postgresql psql -U orszagvaros -d orszagvaros -c "\d users"
```
