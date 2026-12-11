//  server/src/auth/auth.module.ts
import { TypeOrmModule }  from '@nestjs/typeorm';
import { Module }         from '@nestjs/common';
import { MailModule }     from '@/mail/mail.module';
import { OtpService }     from '@/auth/otp.service';
import { UsersModule }    from '@/users/users.module';
import { AuthController } from '@/auth/auth.controller';
import { OtpCode }        from '@/auth/otp-code.entity';

@Module({
  imports: [TypeOrmModule.forFeature([OtpCode]), MailModule, UsersModule],
  providers: [OtpService],
  controllers: [AuthController],
})

export class AuthModule {}
