//  src/app.module.ts masik@pelda.hu teszt@pelda.hu
import { TypeOrmModule }                from '@nestjs/typeorm';
import { ThrottlerModule }              from '@nestjs/throttler';
import { join }                         from 'path';
import { APP_GUARD }                    from '@nestjs/core';
import { AppService }                   from '@/app.service';
import { ConfigModule, ConfigService }  from '@nestjs/config';
import { Module }                       from '@nestjs/common';
import { AppController }                from '@/app.controller';
import { AuthModule }                   from '@/auth/auth.module';
import { ChatModule }                   from '@/chat/chat.module';
import { MailModule }                   from '@/mail/mail.module';
import { RoomsModule }                  from '@/rooms/rooms.module';
import { UsersModule }                  from '@/users/users.module';
import { ServeStaticModule }            from '@nestjs/serve-static';
import { RoundsModule }                 from '@/rounds/rounds.module';
import { envValidationSchema }          from '@/config/env.validation';
import { LettersModule }                from '@/letters/letters.module';
import { CategoriesModule }             from '@/categories/categories.module';
import { HttpThrottlerGuard }           from '@/common/guards/http-throttler.guard';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: envValidationSchema,
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get<string>('DB_HOST'),
        port: config.get<number>('DB_PORT'),
        username: config.get<string>('DB_USER'),
        password: config.get<string>('DB_PASSWORD'),
        database: config.get<string>('DB_NAME'),
        autoLoadEntities: true,
        synchronize: false,
      }),
    }),
    CategoriesModule,
    LettersModule,
    UsersModule,
    AuthModule,
    MailModule,
    RoomsModule,
    RoundsModule,
    ChatModule,
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 120 }]),
    ...(process.env.NODE_ENV === 'production'
      ? [ServeStaticModule.forRoot({ rootPath: join(__dirname, '..', 'public'), exclude: ['/api/{*path}'] })]
      : []),
  ],
  controllers: [AppController],
  providers: [AppService, { provide: APP_GUARD, useClass: HttpThrottlerGuard }],
})

export class AppModule {}
