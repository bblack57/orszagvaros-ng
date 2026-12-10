# Lecke 10 – Az első API-hívás: Angular → NestJS

## Dev proxy
```
böngésző → localhost:4200/api/...  →(proxy)→  localhost:3100/api/... (NestJS)
```
Szerver – `main.ts` (`create` után, `listen` előtt):
```ts
app.setGlobalPrefix('api');
```
Kliens – `client/proxy.conf.json`:
```json
{ "/api": { "target": "http://localhost:3100", "secure": false } }
```
`angular.json` → `serve`:
```json
"options": { "proxyConfig": "proxy.conf.json" },
```
⚠️ `angular.json` módosítás után a kliens újraindítása kell. Furcsa viselkedésnél: **Cmd+Shift+R**.

## Service – `services/category-api.ts`
```bash
npx ng g service services/category-api
```
```ts
@Injectable({ providedIn: 'root' })          // egy példány, nem kell bejegyezni
export class CategoryApi {
  private readonly http = inject(HttpClient); // modern DI (konstruktor helyett)

  getAll() {
    return this.http.get<string[]>('/api/categories');   // Observable
  }
}
```
Observable: a kérés **csak feliratkozásra** indul.

## Azonnali betöltés – `toSignal`
```ts
private readonly categoryApi = inject(CategoryApi);
protected readonly categories = toSignal(this.categoryApi.getAll(), { initialValue: [] });
```
```html
@for (key of categories(); track key) {
  <li class="list-inline-item">{{ 'categories.' + key | translate }}</li>
}
```
React: `useState` + `useEffect(fetch)` → itt egy sor.

## Eseményre induló kérés – `subscribe`
```ts
protected readonly letter = signal<string | null>(null);

protected draw() {
  this.letterApi.draw().subscribe((res) => this.letter.set(res.key));
}
```
```html
<button type="button" class="btn btn-primary btn-sm" (click)="draw()">
  {{ 'home.drawLetter' | translate }}
</button>
@if (letter()) {
  <div class="display-1">{{ letter() }}</div>
}
```

## Angular sablon ↔ React
| Angular | React |
|---|---|
| `{{ x }}` | `{x}` |
| `[attr]="x"` | `attr={x}` |
| `(click)="f()"` | `onClick={f}` |
| `@if (x) { }` | `{x && ...}` |
| `@for (i of list; track i) { }` | `list.map(i => <... key={i}>)` |
| `signal()` / `sig.set()` | `useState` / `setX` |
