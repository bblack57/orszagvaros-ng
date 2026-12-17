import type { Request, Response }           from 'express';
import { JwtService }                       from '@nestjs/jwt';
import { ConfigService }                    from '@nestjs/config';
import { Throttle }                         from '@nestjs/throttler';
import { OtpService }                       from '@/auth/otp.service';
import { UsersService }                     from '@/users/users.service';
import { Public }                           from '@/auth/public.decorator';
import { VerifyOtpDto }                     from '@/auth/dto/verify-otp.dto';
import { RequestOtpDto }                    from '@/auth/dto/request-otp.dto';
import { Body, Controller, Get, HttpCode, Post, Req, Res, UnauthorizedException } from '@nestjs/common';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly otpService: OtpService,
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
  ) {}

  @Public()
  @Throttle({ default: { limit: 5, ttl: 600_000 } })
  @Post('otp/request')
  @HttpCode(204)
  async requestOtp(@Body() dto: RequestOtpDto): Promise<void> {
    await this.otpService.request(dto.email);
  }

  @Public()
  @Throttle({ default: { limit: 10, ttl: 600_000 } })
  @Post('otp/verify')
  @HttpCode(200)
  async verifyOtp(@Body() dto: VerifyOtpDto, @Res({ passthrough: true }) res: Response) {
    await this.otpService.verify(dto.email, dto.code);
    const user  = await this.usersService.findOrCreateByEmail(dto.email);
    const token = await this.jwtService.signAsync({ sub: user.id });
    res.cookie('access_token', token, {
      httpOnly: true,
      secure: this.config.get('NODE_ENV') === 'production',
      sameSite: 'lax',
      maxAge: 30 * 24 * 60 * 60 * 1000,
      path: '/',
    });

    return { id: user.id, email: user.email, username: user.username };
  }
  
  @Get('me')
  async me(@Req() req: Request & { userId: string }) {
    const user = await this.usersService.findById(req.userId);
    if (!user) 
      throw new UnauthorizedException({ code: 'AUTH_REQUIRED' });
    
    return { id: user.id, email: user.email, username: user.username };
  }

  @Public()
  @Post('logout')
  @HttpCode(204)
  logout(@Res({ passthrough: true }) res: Response): void {
    res.clearCookie('access_token', { path: '/' })
  }

}
