//  server/src/auth/otp.service.ts
import { Repository }             from 'typeorm';
import { createHmac, randomInt }  from 'node:crypto';
import { Mailer }                 from '@/mail/mailer';
import { Injectable }             from '@nestjs/common';
import { ConfigService }          from '@nestjs/config';
import { InjectRepository }       from '@nestjs/typeorm';
import { OtpCode }                from '@/auth/otp-code.entity';

const CODE_TTL_MS = 10 * 60 * 1000; // 10 perc

@Injectable()
export class OtpService {
  constructor(
    @InjectRepository(OtpCode) private readonly otpRepo: Repository<OtpCode>,
    private readonly mailer: Mailer,
    private readonly config: ConfigService,
  ) {}

  async request(email: string): Promise<void> {
    const code = randomInt(0, 1_000_000).toString().padStart(6, '0');

    await this.otpRepo.save({
      email,
      codeHash: this.hash(code),
      expiresAt: new Date(Date.now() + CODE_TTL_MS),
    });

    await this.mailer.sendOtp(email, code);
  }

  private hash(code: string): string {
    return createHmac('sha256', this.config.getOrThrow<string>('OTP_SECRET'))
      .update(code)
      .digest('hex');
  }
  
}
