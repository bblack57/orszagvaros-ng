# Lecke 40 – Szabályok oldal

## Miért kell ez?
A régi szabályoldal elavult volt (időkorlát, AI nélkül). A jóváhagyott szöveg (`docs/szabalyok.md`) a régi játék elrendezésében: tartalomjegyzék + szakaszok, ugrással.

## Szöveg – `hu.json`
`rules.title`, `rules.toc`, `rules.back`, `rules.sections.<kulcs>.title|body` – 11 szakasz; a `body` HTML (`<b>`, `<ul>`, `<ol>`, `<p>`). (A szöveget Claude tette be – tartalom, nem kód.)

## Görgetés a horgonyokhoz – `app.config.ts`
```ts
provideRouter(routes, withComponentInputBinding(),
  withInMemoryScrolling({ anchorScrolling: 'enabled', scrollPositionRestoration: 'top' })),
```

## Oldal
```ts
// rules.ts – a sorrend a kódban
protected readonly sections = ['whatIs', 'requirements', …, 'tips'];
```
```html
<!-- rules.html -->
<a routerLink="." [fragment]="s">…</a>          <!-- href="#…" a főoldalra vinne -->
<h4 [id]="s">{{ 'rules.sections.' + s + '.title' | translate }}</h4>
<div [innerHTML]="'rules.sections.' + s + '.body' | translate"></div>   <!-- az Angular kiszűri a veszélyes elemeket -->
```
Fejléc: `row` – cím (`col`) + Vissza gomb (`col-auto`).

## Próba ✓
