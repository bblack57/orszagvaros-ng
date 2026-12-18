import { Mailer }         from '@/mail/mailer';
import { ConfigService }  from '@nestjs/config';
import { Module }         from '@nestjs/common';
import { ResendMailer }   from '@/mail/resend-mailer';
import { ConsoleMailer }  from '@/mail/console-mailer';

@Module({
  providers: [
    {
      provide: Mailer,
      inject: [ConfigService],
      useFactory: (config: ConfigService): Mailer =>
        config.get<string>('MAIL_DRIVER') === 'resend' ? new ResendMailer(config) : new ConsoleMailer(),
    },
  ],
  exports: [Mailer],
})

export class MailModule {}
