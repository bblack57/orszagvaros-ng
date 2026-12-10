# Lecke 06 – Bootstrap + SCSS az Angularban

## Telepítés (`client/`)
```bash
npx ng add @ng-bootstrap/ng-bootstrap
```
Felteszi: `@ng-bootstrap/ng-bootstrap`, `bootstrap`, `@popperjs/core`, `@angular/localize`.

### ⚠️ ERESOLVE hiba
Az Angular-csomagok verziója nem egyezik → **ne** `--force` / `--legacy-peer-deps`, hanem:
```bash
npx ng update @angular/core @angular/cli
```

### ⚠️ `Cannot statically analyze bootstrapApplication call`
Az `ng add` nem érti a `@/` aliast a `main.ts`-ben → a beállítást kézzel kell befejezni (lent).

## `@angular/localize`
`tsconfig.app.json`:
```json
"compilerOptions": {
  "types": ["@angular/localize"]
}
```
`angular.json` → `build.options`:
```json
"browser": "src/main.ts",
"polyfills": ["@angular/localize/init"],
```

| Hol | Mező | Mire |
|---|---|---|
| `package.json` | `type` | modulrendszer (`"module"`) |
| `package.json` | `types` | közzétett csomag típusfájlja |
| `tsconfig` | `compilerOptions.types` | globális típusok |

## Bootstrap betöltése + testreszabás – `src/styles.scss`
```scss
@use 'bootstrap/scss/bootstrap' with (
  $primary: #2e7d32,
);
```
- `styles.scss` → **globális** stílus.
- `komponens.scss` → csak az adott komponensé (elszigetelt). Ha nem kell, ne legyen.

## ng-bootstrap komponens használata
`app.ts`:
```ts
import { NgbTooltip } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-root',
  imports: [NgbTooltip],          // amit a sablon használ, ide kell
  templateUrl: './app.html',
})
export class App {}
```
`app.html`:
```html
<button type="button" class="btn btn-primary btn-sm" ngbTooltip="Súgó szöveg">Gomb</button>
```

## NG8113: All imports are unused
Az `imports` tömbben van valami, amit a sablon nem használ → töröld.
