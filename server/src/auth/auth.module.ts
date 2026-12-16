//  server/src/auth/auth.module.ts
import { JwtModule }      from '@nestjs/jwt';
import { TypeOrmModule }  from '@nestjs/typeorm';
import { APP_GUARD }      from '@nestjs/core';
import { ConfigService }  from '@nestjs/config';
import { Module }         from '@nestjs/common';
import { MailModule }     from '@/mail/mail.module';
import { OtpService }     from '@/auth/otp.service';
import { UsersModule }    from '@/users/users.module';
import { JwtAuthGuard }   from '@/auth/jwt-auth.guard';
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
  providers: [OtpService, { provide: APP_GUARD, useClass: JwtAuthGuard }],
  controllers: [AuthController],
  exports: [JwtModule],
})

export class AuthModule {}
