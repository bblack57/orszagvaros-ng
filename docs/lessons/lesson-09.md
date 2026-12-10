# Lecke 09 – Keret: fejléc és lábléc

```
<div class="d-flex flex-column min-vh-100">   ← legalább képernyőnyi, függőleges
  <app-header />
  <main class="container py-4 flex-grow-1">   ← kitölti a maradékot
    <router-outlet />
  </main>
  <app-footer />                               ← így mindig alul
</div>
```

## Generálási alapértelmezések – `angular.json`
```json
"schematics": {
  "@schematics/angular:component": { "style": "none", "skipTests": true },
  "@schematics/angular:service":   { "skipTests": true }
}
```
```bash
npx ng g component components/header
npx ng g component components/footer
```
- `pages/` = oldalak (routerrel), `components/` = oldalak részei (selectorral).
- Ha mégis kell saját stílus: `--style=scss`.

## Header
```html
<nav class="navbar bg-primary" data-bs-theme="dark">
  <div class="container">
    <a class="navbar-brand" routerLink="/">{{ 'app.title' | translate }}</a>
  </div>
</nav>
```
```ts
@Component({
  selector: 'app-header',                    // → <app-header /> (React: <Header />)
  imports: [RouterLink, TranslatePipe],
  templateUrl: './header.html',
})
export class Header {}
```

## Footer – paraméteres fordítás
`hu.json`:
```json
"footer": { "copyright": "© {{year}} Ország-város" }
```
`footer.ts`:
```ts
export class Footer {
  protected readonly year = new Date().getFullYear();   // protected = csak a saját sablonja
}
```
`footer.html`:
```html
<footer class="py-3 bg-body-tertiary text-center small">
  {{ 'footer.copyright' | translate: { year } }}
</footer>
```
⚠️ Pipe-paraméter: **kettősponttal** → `érték | pipe: param`. `{ year }` = `{ year: year }`.

## App
```ts
imports: [RouterOutlet, Header, Footer],
```

## Miért CLI-generálás?
Egységes elnevezés, a projekt beállításait követi, NestJS-ben modulba is bejegyez, a csapatok ezt várják.
