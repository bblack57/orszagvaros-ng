# Lecke 00 – Alapok

## Mit építettünk?
```
orszagvaros-ng/
├── .nvmrc            → Node 24
├── .gitignore
├── README.md
├── docs/             → terv, napló, leckék
├── server/           → NestJS 12 (port 3100)
└── client/           → Angular 22 (port 4200)
```

## Fogalmak

### nvm és `.nvmrc`
Több Node-verzió egymás mellett. A projekt mappájában:
```bash
nvm use        # a .nvmrc alapján vált (24)
```

### `npx csomag@latest`
Lefuttatja a csomag legfrissebb verzióját telepítés nélkül → nincs elavult globális CLI.

### `--skip-git`
A NestJS és az Angular CLI alapból saját git-repót hozna létre. Mivel a gyökérben már van repó, ez kikapcsolja.

### Git azonosító
```bash
git config --global user.name  "Fekete Béla"        # megjelenő név
git config --global user.email "bfekete66@gmail.com" # ez köti a GitHub-profilhoz
```

### SSH-kulcs szolgáltatásonként
```
~/.ssh/config
Host github.com
  IdentityFile ~/.ssh/id_ed25519_github
  IdentitiesOnly yes      # csak ezt a kulcsot próbálja
  UseKeychain yes         # jelszó a macOS kulcskarikában
```
`.pub` = nyilvános (feltölthető), `.pub` nélküli = titkos (soha nem osztjuk meg).

### Port környezeti változóból
```ts
await app.listen(process.env.PORT ?? 3000);
```
```bash
PORT=3100 npm run start:dev
```
Railway-en a platform adja a `PORT`-ot.

### `@/` alias
`tsconfig.json`:
```json
"paths": { "@/*": ["./src/*"] }
```
```ts
import { AppService } from '@/app.service';   // szerver
import { App } from '@/app/app';              // kliens
```
- NestJS: a CLI fordításkor átírja, a Jest a `tsconfig.json`-ból olvassa.
- Angular: az esbuild magától ismeri. Ha nem találja → `rm -rf .angular/cache` és újraindítás.

## Indítás
```bash
# 1. terminál
cd server && nvm use && PORT=3100 npm run start:dev
# 2. terminál
cd client && nvm use && npm start
```

## Lecke lezárása
```bash
git add -A && git commit -m "Lecke 00: ..." && git tag lesson-00 && git push origin master --tags
```
