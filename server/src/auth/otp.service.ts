//  server/src/auth/otp.service.ts
import { Repository }       from 'typeorm';
import { Mailer }           from '@/mail/mailer';
import { ConfigService }    from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { OtpCode }          from '@/auth/otp-code.entity';
import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';
import { Injectable, UnauthorizedException }      from '@nestjs/common';

const CODE_TTL_MS = 10 * 60 * 1000; // 10 perc
const MAX_ATTEMPTS = 5;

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

  async verify(email: string, code: string): Promise<void> {
    const otp = await this.otpRepo.findOne({
      where: { email },
      order: { createdAt: 'DESC' },
    });

    if (!otp || otp.consumedAt) 
      throw new UnauthorizedException({ code: 'OTP_INVALID' });

    if (otp.expiresAt < new Date()) 
      throw new UnauthorizedException({ code: 'OTP_EXPIRED' });

    if (otp.attempts >= MAX_ATTEMPTS) 
      throw new UnauthorizedException({ code: 'OTP_TOO_MANY_ATTEMPTS' });

    if (!this.matches(code, otp.codeHash)) {
      await this.otpRepo.increment({ id: otp.id }, 'attempts', 1);
      throw new UnauthorizedException({ code: 'OTP_INVALID' });
    }

    await this.otpRepo.update(otp.id, { consumedAt: new Date() });
  }

  private matches(code: string, storedHash: string): boolean {
    const a = Buffer.from(this.hash(code), 'hex');
    const b = Buffer.from(storedHash, 'hex');
    return a.length === b.length && timingSafeEqual(a, b);
  }

  private hash(code: string): string {
    return createHmac('sha256', this.config.getOrThrow<string>('OTP_SECRET'))
      .update(code)
      .digest('hex');
  }
  
}
