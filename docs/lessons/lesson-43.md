# Lecke 43 – Dockerfile, helyi próba éles módban

## Miért kell Dockerfile?
A Railway Dockerfile nélkül is épít Node-alkalmazást, de nálunk egy repóban két alkalmazás van: előbb az Angulart kell lefordítani, a kész fájlokat a szerver `public` mappájába tenni, és csak utána indul a NestJS. Ezt a sorrendet mi írjuk le. (Az M3gannál is így volt.)

**Miért helyben is?** Az éles mód (`NODE_ENV=production`: statikus fájlok, `secure` süti, lefordított migráció) eddig sosem futott; a Railway-en minden próba push + pár perc várakozás + távoli napló. Helyben egy perc. Makefile nem kell – egyetlen hosszú parancs van (lent).

## `.dockerignore` (gyökér)
```
**/node_modules
**/dist
**/.angular
**/.env
**/.cookies
.git
docs
*.log
.DS_Store
```
→ gyorsabb, és a `.env` titkai nem kerülhetnek a képbe.

## `Dockerfile` (gyökér) – három lépcső
```dockerfile
FROM node:24-alpine AS client-build        # npm ci → npm run build (dist/client/browser)
FROM node:24-alpine AS server-build        # npm ci → npm run build && npm prune --omit=dev
FROM node:24-alpine                        # csak: package.json, node_modules, dist, public
ENV NODE_ENV=production
COPY --chown=node:node --from=client-build /app/client/dist/client/browser ./public
USER node
CMD ["node", "dist/main"]
```
- `npm ci` – pontosan a lock fájl szerint; előbb csak a `package*.json` → a Docker rétegei gyorsítótárazzák a lassú telepítést.
- `/app/dist/../public` = `/app/public` – ezt keresi a `ServeStaticModule`.
- `USER node` – nem rootként fut.

## Helyi indítás (a gyökérben)
```bash
docker build -t orszagvaros . && docker run --rm --init -p 3000:3000 --env-file server/.env \
  -e NODE_ENV=production -e PORT=3000 -e DB_HOST=host.docker.internal --name orszagvaros orszagvaros
```
- `host.docker.internal` – a konténerből a Mac (a `localhost` ott maga a konténer).
- Chrome-mal: `http://localhost`-on elfogadja a `secure` sütit.
- Leállítás: a Node PID 1-ként nem kapja meg a Ctrl+C-t → `--init`; ha mégis beragad: másik ablakban `docker kill orszagvaros` (vagy OrbStack → Containers → Stop).

## Hiba: `EACCES: permission denied, open '/app/public/i18n/hu.json'`
A `hu.json`-t Claude eszköze `600` jogosultsággal mentette; a `COPY` megőrzi, a `node` felhasználó nem olvashatta. Javítás: `chmod -R a+rX client/public` (ok) + `COPY --chown=node:node` (biztonsági háló).

## Próba ✓
Belépés (kód a konténer naplójában), felhasználónév, szoba létrehozása, frissítés a szobában (az `index.html`-visszaadás működik).
