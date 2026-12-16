# Lecke 29 – A kör adatmodellje

## Miért kell ez?
A körnek és a válaszoknak túl kell élniük egy oldalfrissítést vagy szerver-újraindítást, és a 7. fázisban a válaszokból számolunk pontot → adatbázis.

## A kör szabályai (döntések)
- Kör vége: először „mindenki beküldte” + a host bármikor lezárhatja; később időre (szobánként választható).
- Pörgető: a lobbylista sorrendjében körbe; aki nincs bent, kimarad → a pörgetőt eltároljuk.
- „Pörgetés” → mindenkinél pörög (animáció) → „Stop” → a szerver sorsol → mindenkinél ott áll meg.
- Pontozás (7. fázis): egyedi 1, ismétlődő 0,5, rossz/üres 0.

## `server/src/rounds/round.entity.ts`
```ts
export enum RoundStatus { Spinning = 'spinning', Playing = 'playing', Finished = 'finished' }

@Entity('rounds')
@Unique(['roomId', 'number'])                    // egy szobában nincs két „3. kör”
export class Round {
  @PrimaryGeneratedColumn('uuid') id: string;

  @ManyToOne(() => Room, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'room_id' }) room: Room;
  @Column({ name: 'room_id', type: 'uuid' }) roomId: string;

  @Column({ type: 'int' }) number: number;

  @ManyToOne(() => User, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'spinner_id' }) spinner: User;
  @Column({ name: 'spinner_id', type: 'uuid' }) spinnerId: string;

  @Column({ type: 'varchar', length: 2, nullable: true }) letter: string | null;   // CS, GY, SZ…; pörgés közben null

  @Column({ type: 'enum', enum: RoundStatus, enumName: 'round_status', default: RoundStatus.Spinning })
  status: RoundStatus;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt: Date;
  @Column({ name: 'started_at', type: 'timestamptz', nullable: true }) startedAt: Date | null;   // mi töltjük ki
  @Column({ name: 'ended_at', type: 'timestamptz', nullable: true }) endedAt: Date | null;
}
```

## `server/src/rounds/round-answer.entity.ts`
```ts
@Entity('round_answers')
export class RoundAnswer {
  @PrimaryColumn({ name: 'round_id', type: 'uuid' }) roundId: string;     // összetett kulcs, mint a room_members
  @PrimaryColumn({ name: 'user_id', type: 'uuid' }) userId: string;

  @ManyToOne(() => Round, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'round_id' }) round: Round;
  @ManyToOne(() => User, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'user_id' }) user: User;

  @Column({ type: 'jsonb' })
  answers: Partial<Record<Category, string>>;    // { country: 'Kenya', city: 'Kairó', … } – bármelyik hiányozhat

  @CreateDateColumn({ name: 'submitted_at', type: 'timestamptz' }) submittedAt: Date;
}
```
- `jsonb`: egy oszlopban egy JSON objektum – egy új kategóriához nem kell migráció.
- Az entity a tábla „tervrajza” (mint a Prisma schema, de TypeScript-osztály) – a táblát a migráció hozza létre.

## Modul és migráció
```bash
npx nest g module rounds          # + app.module.ts-be beírva (az importot @/-ra javítottuk)
```
```ts
// server/src/rounds/rounds.module.ts
imports: [TypeOrmModule.forFeature([Round, RoundAnswer])],
```
Külön modul: a `RoundsModule` használja majd a `RoomsModule`-t, fordítva nem → nincs körkörös függőség.

```bash
npm run migration:generate -- src/migrations/CreateRounds
npm run migration:run
```
Honnan tudja, mit kell migrálni? `-d src/config/data-source.ts` → `entities: ['…/**/*.entity{.ts,.js}']` (ezért kell a `.entity.ts` név) → összeveti az adatbázissal → a **különbséget** írja SQL-be (új tábla, megváltozott oszlop is). Futtatás előtt mindig átnézni.
