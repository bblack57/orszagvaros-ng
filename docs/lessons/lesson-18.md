# Lecke 18 – Felhasználónév megadása

```
Belépés → van username?  igen → /
                         nem  → /username → PATCH /api/users/me → /
```

## Szerver

### DTO – `users/dto/update-username.dto.ts`
```ts
export class UpdateUsernameDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @Matches(/^[\p{L}\p{N}_.-]{3,32}$/u)   // \p{L} betű (ékezetes is), \p{N} szám; u = Unicode
  username: string;
}
```

### Service – kis/nagybetűtől független egyediség
```ts
const taken = await this.usersRepo
  .createQueryBuilder('u')
  .where('LOWER(u.username) = LOWER(:username)', { username })   // paraméter, NEM szövegösszefűzés
  .andWhere('u.id <> :userId', { userId })                        // a saját név nem ütközés
  .getExists();
if (taken) throw new ConflictException({ code: 'USERNAME_TAKEN' });   // 409
```

### Saját paraméter-dekorátor – `auth/current-user-id.decorator.ts`
```ts
export const CurrentUserId = createParamDecorator((_data: unknown, ctx: ExecutionContext): string => {
  const req = ctx.switchToHttp().getRequest<Request & { userId: string }>();
  return req.userId;     // a guard írta bele
});
```

### Végpont – `users.controller.ts`
```ts
@Patch('me')             // részleges módosítás; „me” → csak a sajátodat
async updateMe(@CurrentUserId() userId: string, @Body() dto: UpdateUsernameDto) {
  const user = await this.usersService.updateUsername(userId, dto.username);
  return { id: user.id, email: user.email, username: user.username };
}
```

## Kliens

```ts
// services/auth.ts
updateUsername(username: string) {
  return this.http.patch<CurrentUser>('/api/users/me', { username })
    .pipe(tap((user) => this.user.set(user)));
}

// pages/login/login.ts – belépés után
next: (user) => this.router.navigateByUrl(user.username ? '/' : '/username'),

// pages/username/username.ts
protected readonly form = this.fb.nonNullable.group({
  username: ['', [Validators.required, Validators.pattern(/^[\p{L}\p{N}_.-]{3,32}$/u)]],
});
protected save() {
  const username = this.form.controls.username;
  if (username.invalid) { username.markAsTouched(); return; }
  this.start();
  this.auth.updateUsername(username.value).subscribe({
    next: () => this.router.navigateByUrl('/'),
    error: (err: HttpErrorResponse) => this.fail(err),
  });
}
```
```html
<form [formGroup]="form" (ngSubmit)="save()">            <!-- HÍVJA a metódust -->
  <label for="username" class="form-label">...</label>
  <input id="username" type="text" formControlName="username" autocomplete="username" ... />
```
- `label for` = `input id`.
- Formátum: kliens **és** szerver (ugyanaz a regex). Foglaltság: csak a szerver.

## Próba (curl)
```bash
curl -s -c /tmp/ov-cookies.txt -X POST http://localhost:3100/api/auth/otp/verify -H "Content-Type: application/json" -d '{"email":"...","code":"..."}'
curl -i -b /tmp/ov-cookies.txt -X PATCH http://localhost:3100/api/users/me -H "Content-Type: application/json" -d '{"username":"Béla"}'
```
`-s` = csak a válasz törzse.
