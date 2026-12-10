# Lecke 08 – Routing és az első saját oldal

```
App (keret)
 └── <router-outlet />          ← ide tölti be a router az oldalt (React: <Outlet />)
      ├── /        → Home
      └── /bármi   → NotFound (404)
```

## Komponens generálása (`client/`)
```bash
npx ng g component pages/home --skip-tests --style=none
```
→ `src/app/pages/home/home.ts` + `home.html`. Elnevezés: kötőjellel (`pages/not-found` → `NotFound`).

## Oldal – `home.ts` / `home.html`
```ts
@Component({
  selector: 'app-home',
  imports: [TranslatePipe],
  templateUrl: './home.html',
})
export class Home {}
```
```html
<h1 class="mb-2">{{ 'home.title' | translate }}</h1>
<p class="lead text-body-secondary">{{ 'home.subtitle' | translate }}</p>
```

## Útvonalak – `app.routes.ts`
```ts
export const routes: Routes = [
  { path: '',   component: Home },
  { path: '**', component: Notfound },   // MINDIG az utolsó!
];
```
- Felülről lefelé az első egyező nyer.
- `'*'` ≠ `'**'` → a `'**'` jelenti a „minden mást”.

## Keret – `app.html` / `app.ts`
```html
<main class="container py-4">
  <router-outlet />
</main>
```
```ts
imports: [RouterOutlet],
```

## Link
```html
<a routerLink="/">{{ 'notFound.subtitle' | translate }}</a>
```
```ts
import { RouterLink } from '@angular/router';
imports: [TranslatePipe, RouterLink],
```
- `routerLink` = React Router `<Link>` → nincs teljes újratöltés.
- **Csak abba a komponensbe** importáld, amelyik sablonja használja (standalone).
