//  server/src/auth/auth.module.ts
import { JwtModule }      from '@nestjs/jwt';
import { ConfigService }  from '@nestjs/config';
import { TypeOrmModule }  from '@nestjs/typeorm';
import { Module }         from '@nestjs/common';
import { MailModule }     from '@/mail/mail.module';
import { OtpService }     from '@/auth/otp.service';
import { UsersModule }    from '@/users/users.module';
import { AuthController } from '@/auth/auth.controller';
import { OtpCode }        from '@/auth/otp-code.entity';

@Module({
  imports: [TypeOrmModule.forFeature([OtpCode]), MailModule, UsersModule,
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.getOrThrow<string>('JWT_SECRET'),
        signOptions: { expiresIn: '30d' },
      }),
    }),],
  providers: [OtpService],
  controllers: [AuthController],
})

export class AuthModule {}
