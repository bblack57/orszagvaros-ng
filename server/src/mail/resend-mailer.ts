import { Mailer }         from '@/mail/mailer';
import { ConfigService }  from '@nestjs/config';
import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';

const TIMEOUT_MS = 10_000;

@Injectable()
export class ResendMailer extends Mailer {
  private readonly logger = new Logger(ResendMailer.name);

  constructor(private readonly config: ConfigService) {
    super();
  }

  async sendOtp(email: string, code: string): Promise<void> {
    const subject = `Belépési kódod: ${code}`;
    const text    = `A belépési kódod: ${code}\n\nA kód 10 percig érvényes. Ha nem te kérted, hagyd figyelmen kívül ezt a levelet.\n\nOrszág-város`;
    const html    = `<p>A belépési kódod:</p><p style="font-size:24px;font-weight:bold;letter-spacing:4px">${code}</p>` +
                    `<p>A kód 10 percig érvényes. Ha nem te kérted, hagyd figyelmen kívül ezt a levelet.</p><p>Ország-város</p>`;

    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.config.getOrThrow<string>('RESEND_API_KEY')}`,
          'Content-Type': 'application/json',
        },
        signal: AbortSignal.timeout(TIMEOUT_MS),
        body: JSON.stringify({
          from: this.config.get<string>('MAIL_FROM'),
          to: [email],
          reply_to: this.config.get<string>('MAIL_REPLY_TO'),
          subject, text, html,
        }),
      });
      if (!res.ok) {
        this.logger.error(`Resend HTTP ${res.status}: ${await res.text()}`);
        throw new Error('send failed');
      }
    } catch (err) {
      this.logger.error(`Levélküldési hiba: ${(err as Error).message}`);
      throw new ServiceUnavailableException({ code: 'MAIL_FAILED' });
    }
  }

}
