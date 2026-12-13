# Lecke 17 – Belépés a kliensen

```
/login:   e-mail → [Kód kérése] → kód → [Belépés] → főoldal
Fejléc:   belépve: e-mail + [Kijelentkezés]   /   kilépve: [Belépés]
Induláskor: GET /api/auth/me → ki vagyok? (cookie alapján)
```

## Auth service – `services/auth.ts`
```ts
export interface CurrentUser { id: string; email: string; username: string | null; }

@Injectable({ providedIn: 'root' })
export class Auth {
  private readonly http = inject(HttpClient);
  readonly user = signal<CurrentUser | null>(null);
  readonly isLoggedIn = computed(() => this.user() !== null);   // származtatott (React: useMemo)

  loadMe() {
    this.http.get<CurrentUser>('/api/auth/me').subscribe({
      next: (user) => this.user.set(user),
      error: () => this.user.set(null),
    });
  }
  requestOtp(email: string) {
    return this.http.post<void>('/api/auth/otp/request', { email });            // az oldal iratkozik fel
  }
  verifyOtp(email: string, code: string) {
    return this.http.post<CurrentUser>('/api/auth/otp/verify', { email, code })
      .pipe(tap((user) => this.user.set(user)));                                // belenéz, nem változtat
  }
  logout() {
    this.http.post<void>('/api/auth/logout', {}).subscribe(() => this.user.set(null));
  }
}
```
`interface` = objektum formája; `type` = unió és egyéb.

## Induláskor – `app.ts`
```ts
export class App {
  constructor() { inject(Auth).loadMe(); }   // inject() csak létrehozáskor hívható
}
```

## Fejléc
```html
@if (auth.user(); as user) {
  <span class="navbar-text">{{ user.username ?? user.email }}</span>
  <button type="button" class="btn btn-outline-light btn-sm" (click)="auth.logout()">{{ 'auth.logout' | translate }}</button>
} @else {
  <a class="btn btn-outline-light btn-sm" routerLink="/login">{{ 'auth.login' | translate }}</a>
}
```

## Reactive Forms – `login.ts`
```ts
imports: [ReactiveFormsModule, TranslatePipe],

protected readonly step = signal<'email' | 'code'>('email');
protected readonly loading = signal(false);
protected readonly errorCode = signal<string | null>(null);

protected readonly form = this.fb.nonNullable.group({
  email: ['', [Validators.required, Validators.email]],
  code:  ['', [Validators.required, Validators.pattern(/^\d{6}$/)]],
});

protected requestCode() {
  const email = this.form.controls.email;
  if (email.invalid) { email.markAsTouched(); return; }
  this.start();
  this.auth.requestOtp(email.value).subscribe({
    next: () => { this.step.set('code'); this.loading.set(false); },
    error: (err: HttpErrorResponse) => this.fail(err),
  });
}
private fail(err: HttpErrorResponse) {
  this.errorCode.set(err.error?.code ?? 'INTERNAL_ERROR');   // egységes hibaválasz (Lecke 05)
  this.loading.set(false);
}
```

## Sablon – `login.html` (részletek)
```html
<form [formGroup]="form" (ngSubmit)="step() === 'email' ? requestCode() : verify()">
  <input formControlName="email" type="email" class="form-control form-control-sm"
         [class.is-invalid]="form.controls.email.invalid && form.controls.email.touched" />
  <input formControlName="code" inputmode="numeric" maxlength="6" autocomplete="one-time-code" ... />
  <button type="submit" class="btn btn-primary btn-sm" [disabled]="loading()">...</button>
  @if (errorCode(); as code) {
    <div class="alert alert-danger">{{ 'errors.' + code | translate }}</div>
  }
</form>
```
- `(ngSubmit)` → Enterre is; itt a gomb szándékosan `type="submit"`.
- `{{ 'auth.codeSent' | translate: { email: form.controls.email.value } }}` – paraméteres fordítás.

## Ellenőrzött esetek
F5 → bent marad · Kijelentkezés → „Belépés” · rossz kód → „Hibás kód.” · `abc` e-mail → piros, nincs kérés.
