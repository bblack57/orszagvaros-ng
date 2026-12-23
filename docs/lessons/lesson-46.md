# Lecke 46 – Logó, megosztási előnézet és a főoldal új kinézete

## Fájlok
| Fájl | Mire való |
|---|---|
| `client/public/logo.svg` | logó: kérdőjel, körülötte 7 pötty = 7 kategória |
| `client/public/favicon.ico` | a böngészőfül ikonja (16, 32, 48 px; a két kisebb egyszerűsített rajz) |
| `client/public/og-image.jpg` | megosztási kép, 1200×630 (minden elem B betűs) |
| `client/src/app/components/header/header.html` | logó a fejlécben |
| `client/src/index.html` | cím, nyelv, leírás, Open Graph címkék |

## A `public/` mappa
Tartalma az oldal gyökerébe kerül: `client/public/logo.svg` → `/logo.svg`. Importálni nem kell.

## Open Graph
A Facebook és a Messenger ezekből rakja össze az előnézetet:

```html
<meta property="og:title" content="Ország - Város (online játék)">
<meta property="og:image" content="https://orszagvaros.feketebela.hu/og-image.jpg">
```

- **Miért az `index.html`-ben?** A robot jellemzően nem futtat JavaScriptet, csak a nyers HTML-t olvassa. Ezért itt beégetett szöveg van, nem a `hu.json`-ból jön.
- **Miért teljes cím az `og:image`?** A Facebook szervere kéri le a képet, a relatív cím neki nem elég.
- **Következmény:** minden link (a szobameghívó is) ugyanazt az előnézetet kapja.

## Kezdőképernyő-ikonok
| Fájl (`client/public/`) | Mire való |
|---|---|
| `apple-touch-icon.png` (180) | iPhone, iPad – a sarkokat az iOS kerekíti |
| `icon-192.png`, `icon-512.png` | Android, Chrome |
| `icon-maskable-512.png` | Android – a rendszer saját formára vágja, ezért nagyobb a margó |
| `manifest.webmanifest` | név, színek, ikonok; `display: standalone` = böngészősáv nélkül nyílik |

`docs/app-icon-1024.png`: tartalék egy későbbi mobilalkalmazáshoz.

## A főoldal új kinézete
- **Háttérkép:** `.home-bg` (`position: fixed`, `z-index: -1`, `cover`), csak a `home.html`-ben. A `background-position` telefonon 15%, gépen 65%.
- **Header, footer:** `bg-black bg-opacity-50` – átlátszik rajtuk a kép.
- **Üveghatás:** `.card-grid .card` – áttetsző háttér + `backdrop-filter: blur(5px)`. A sima `.card` (szoba, csevegő, szabályok) nem változott.
- **Aktív kártya:** gépen `:hover` és `:focus-within`, telefonon az `in-view` osztály.
- **Ikonok:** `bootstrap-icons` (az `angular.json` `styles` listájában), pl. `<i class="bi bi-people-fill">`.

## Saját direktíva: `appInView`
`client/src/app/directives/in-view.ts` – olyan, mint egy komponens, csak nincs saját HTML-je: meglévő elemnek ad új viselkedést.

- `selector: '[appInView]'` – attribútumként kerül az elemre.
- `host: { '[class.in-view]': 'inView()' }` – osztályt tesz arra az elemre, amelyiken ül.
- `IntersectionObserver` + `rootMargin: '-50% 0px -50% 0px'` – a képernyő középvonalát figyeli.
- Az `imports`-ba is fel kell venni, különben hibaüzenet nélkül nem csinál semmit.
- `@media (hover: none)` – a stílusa csak érintőképernyőn él; a `margin-bottom: 35vh` miatt az utolsó kártya is felér középre.

## Sass
A `darken()` elavult → `@use 'sass:color';` (a fájl legelső sora) és `color.adjust($success, $lightness: -10%)`. Ugyanazt a színt adja.
