# Lecke 11 – Home kártyákkal, Szabályok oldal, színek

## Kártyarács (egyforma magas kártyák, gombok alul)
```html
<div class="row row-cols-1 row-cols-md-2 g-4">     <!-- mobilon 1, md-től 2 oszlop -->
  <div class="col">
    <div class="card h-100">                        <!-- teljes magasság -->
      <div class="card-body d-flex flex-column">
        <h2 class="card-title h5">...</h2>
        <p class="card-text flex-grow-1">...</p>    <!-- kitölti a helyet -->
        <div class="d-flex gap-2">
          <button type="button" class="btn btn-primary btn-sm" disabled>...</button>
        </div>
      </div>
    </div>
  </div>
</div>
```
- Navigál → `<a class="btn ..." routerLink="...">`; műveletet végez → `<button type="button">`.
- Egy oldalon **egy `h1`**.

## Új oldal
```bash
npx ng g component pages/rules
```
```ts
{ path: 'rules', component: Rules },   // a '**' ELÉ
```

## Színes kártyák – Bootstrap 5.3
```html
<div class="card border-primary">                                  <!-- keret -->
<div class="card bg-primary-subtle border-primary-subtle">         <!-- halvány háttér -->
<div class="card text-bg-primary">                                 <!-- erős háttér -->
```
Színek: `primary`, `secondary`, `success`, `danger`, `warning`, `info`, `light`, `dark`.
⚠️ `card-subtle`, `theme-*` = Bootstrap **6 alfa** → nálunk (5.3.9) nincs hatása.

## Saját színek – `src/styles.scss`
```scss
@use 'bootstrap/scss/bootstrap' with (
  $info: #2896e6,     // rgb(40, 150, 230)
  $success: #0ff5d7,  // rgb(15, 245, 215)
  $danger: #ff2c66,   // rgb(255, 44, 102)
  $warning: #f3d51d,  // rgb(243, 213, 29)
);
```
`$primary` nincs megadva → Bootstrap-alapkék (`#0d6efd`).
A Bootstrap mindegyikből számol: `bg-*-subtle`, `border-*-subtle`, `text-*-emphasis`, gomb-szövegszín.

## `type="button"`
`<button>` alapból `submit` → `<form>`-ban elküldené az űrlapot. Mindig írd ki: `type="button"`.

## ng-bootstrap vs. react-bootstrap
ng-bootstrap = csak JS-es komponensek (modal, dropdown, tooltip, collapse, …). Gomb, konténer, kártya, rács = HTML + osztály.
