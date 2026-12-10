# Lecke 07 – Nyelvesítés (ngx-translate)

```
app.html:   {{ 'app.title' | translate }}
               ↓
hu.json:    { "app": { "title": "Ország-város" } }
               ↓
böngésző:   Ország-város
```

## Telepítés (`client/`)
```bash
npm install @ngx-translate/core @ngx-translate/http-loader
```

## Nyelvi fájlok – `client/public/i18n/`
`public/` → változtatás nélkül kiszolgálva a gyökércímen: `/i18n/hu.json`.
```json
{
  "app":    { "title": "Ország-város" },
  "errors": { "CATEGORY_NOT_FOUND": "Nincs ilyen kategória." }
}
```
- `errors.*` = a szerver hibakódjai **pontosan** (nagybetű).
- `en.json` = `{}` egyelőre; hiányzó kulcsnál a `fallbackLang` (hu) szövege jelenik meg.

| | Beépítve (React-appban) | `public/` (itt) |
|---|---|---|
| Betöltés | a kóddal együtt | +1 kérés induláskor |
| Csomag | minden nyelv benne | csak a használt nyelv |
| Angular-szokás | ritka | **bevett** |

## Bekötés – `src/app/app.config.ts`
```ts
providers: [
  provideBrowserGlobalErrorListeners(),
  provideRouter(routes),
  provideHttpClient(),                                  // HTTP (loader + később API)
  provideTranslateService({
    loader: provideTranslateHttpLoader({ prefix: '/i18n/', suffix: '.json' }),
    lang: 'hu',                                         // induló nyelv
    fallbackLang: 'hu',                                 // ha hiányzik a kulcs
  }),
],
```
`app.config.ts` = az Angular-alkalmazás „AppModule”-ja.

## Használat
`app.ts`:
```ts
@Component({
  imports: [NgbTooltip, TranslatePipe],   // a pipe-ot is importálni kell
  ...
})
```
`app.html`:
```html
<h1>{{ 'app.title' | translate }}</h1>                       <!-- szöveg -->
<button [ngbTooltip]="'demo.tooltip' | translate">           <!-- attribútum -->
  {{ 'demo.button' | translate }}
</button>
```

## Angular sablon vs. React
| Angular | React |
|---|---|
| `{{ kifejezés }}` | `{kifejezés}` |
| `[title]="kifejezés"` | `title={kifejezés}` |
| `title="fix"` | `title="fix"` |
| `'kulcs' \| translate` | `t('kulcs')` |
