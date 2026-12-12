# Lecke 15 – JWT httpOnly cookie-ban

```
POST /api/auth/otp/verify  → jó kód → Set-Cookie: access_token=<JWT>; HttpOnly; SameSite=Lax
GET  /api/auth/me          → böngésző küldi a cookie-t → Guard ellenőriz → 200 / 401
POST /api/auth/logout      → cookie törlése → 204
```

## JWT
`fejléc.tartalom.aláírás` – a tartalom **olvasható** (`{"sub":"<userId>","iat":...,"exp":...}`), de **nem hamisítható** (aláírás). Titok nem kerül bele.

## Telepítés, beállítás
```bash
npm install @nestjs/jwt cookie-parser
npm install -D @types/cookie-parser
```
`.env`: `JWT_SECRET=...` (külön kulcs!), Joi: `Joi.string().min(32).required()`.
`main.ts`: `app.use(cookieParser());`

```ts
// auth.module.ts
JwtModule.registerAsync({
  inject: [ConfigService],
  useFactory: (config: ConfigService) => ({
    secret: config.getOrThrow<string>('JWT_SECRET'),
    signOptions: { expiresIn: '30d' },
  }),
}),
```

## Belépés – cookie beállítása
```ts
async verifyOtp(@Body() dto: VerifyOtpDto, @Res({ passthrough: true }) res: Response) {
  ...
  const token = await this.jwtService.signAsync({ sub: user.id });
  res.cookie('access_token', token, {
    httpOnly: true,                                            // JS nem olvassa
    secure: this.config.get('NODE_ENV') === 'production',      // élesben csak HTTPS
    sameSite: 'lax',                                           // CSRF ellen
    maxAge: 30 * 24 * 60 * 60 * 1000,
    path: '/',
  });
  return { id: user.id, email: user.email, username: user.username };
}
```
⚠️ `@Res()` **passthrough nélkül** → nekünk kell kézzel válaszolni, különben a kérés lóg.

## Guard
```
Kérés → Guard (ki vagy?) → Pipe (jó az adat?) → Controller
```
```ts
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<Request & { userId?: string }>();
    const token: unknown = req.cookies?.access_token;
    if (typeof token !== 'string') throw new UnauthorizedException({ code: 'AUTH_REQUIRED' });
    try {
      const payload = await this.jwtService.verifyAsync<{ sub: string }>(token);
      req.userId = payload.sub;
      return true;
    } catch {
      throw new UnauthorizedException({ code: 'AUTH_REQUIRED' });
    }
  }
}
```

## Végpontok
```ts
@Get('me')
@UseGuards(JwtAuthGuard)
async me(@Req() req: Request & { userId: string }) { ... findById ... }

@Post('logout')
@HttpCode(204)
logout(@Res({ passthrough: true }) res: Response): void {
  res.clearCookie('access_token', { path: '/' });    // ugyanaz a path!
}
```
Kijelentkezés **guard nélkül** – lejárt tokennel is működnie kell.

## Próba curl-lel (cookie-tárolóval)
```bash
curl -i -c /tmp/ov-cookies.txt -X POST .../api/auth/otp/verify -H "Content-Type: application/json" -d '{...}'
curl -i -b /tmp/ov-cookies.txt .../api/auth/me
curl -i -b /tmp/ov-cookies.txt -c /tmp/ov-cookies.txt -X POST .../api/auth/logout
```
`-c` = ment, `-b` = küld.
