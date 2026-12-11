import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { OtpService }                       from '@/auth/otp.service';
import { UsersService }                     from '@/users/users.service';
import { VerifyOtpDto }                     from '@/auth/dto/verify-otp.dto';
import { RequestOtpDto }                    from '@/auth/dto/request-otp.dto';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly otpService: OtpService,
    private readonly usersService: UsersService,
  ) {}

  @Post('otp/request')
  @HttpCode(204)
  async requestOtp(@Body() dto: RequestOtpDto): Promise<void> {
    await this.otpService.request(dto.email);
  }

  @Post('otp/verify')
  @HttpCode(200)
  async verifyOtp(@Body() dto: VerifyOtpDto) {
    await this.otpService.verify(dto.email, dto.code);
    const user = await this.usersService.findOrCreateByEmail(dto.email);
    return { id: user.id, email: user.email, username: user.username };
  }
  
}
