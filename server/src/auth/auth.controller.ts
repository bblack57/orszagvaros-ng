import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { OtpService } from '@/auth/otp.service';
import { RequestOtpDto } from '@/auth/dto/request-otp.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly otpService: OtpService) {}

  @Post('otp/request')
  @HttpCode(204)
  async requestOtp(@Body() dto: RequestOtpDto): Promise<void> {
    await this.otpService.request(dto.email);
  }
  
}
