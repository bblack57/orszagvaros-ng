//  server/src/auth/auth.module.ts
import { TypeOrmModule }  from '@nestjs/typeorm';
import { Module }         from '@nestjs/common';
import { OtpCode }        from '@/auth/otp-code.entity';

@Module({
  imports: [TypeOrmModule.forFeature([OtpCode])],
})

export class AuthModule {}
