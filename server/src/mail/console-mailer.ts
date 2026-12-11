//  server/src/mail/console-mailer.ts
import { Injectable, Logger } from '@nestjs/common';
import { Mailer } from '@/mail/mailer';

@Injectable()
export class ConsoleMailer extends Mailer {
  private readonly logger = new Logger(ConsoleMailer.name);

  async sendOtp(email: string, code: string): Promise<void> {
    this.logger.log(`OTP → ${email}: ${code}`);
  }
}
