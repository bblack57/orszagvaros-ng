import { Mailer }         from '@/mail/mailer';
import { Module }         from '@nestjs/common';
import { ConsoleMailer }  from '@/mail/console-mailer';

@Module({
  providers: [{ provide: Mailer, useClass: ConsoleMailer }],
  exports: [Mailer],
})

export class MailModule {}
