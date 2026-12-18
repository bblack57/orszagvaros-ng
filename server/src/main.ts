//  src/main.ts
import cookieParser                                     from 'cookie-parser';
import { NestFactory }                                  from '@nestjs/core';
import { AppModule }                                    from '@/app.module';
import { ConfigService }                                from '@nestjs/config';
import { BadRequestException, Logger, ValidationPipe }  from '@nestjs/common';
import { NestExpressApplication }                       from '@nestjs/platform-express';
import { AllExceptionsFilter }                          from '@/common/filters/all-exceptions.filter';

async function bootstrap() {
  const logger  = new Logger('Bootstrap');
  const app     = await NestFactory.create<NestExpressApplication>(AppModule);
  app.set('trust proxy', 1);
  app.use(cookieParser());
  app.setGlobalPrefix('api');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,      
      exceptionFactory: (errors) =>
        new BadRequestException({
          code: 'VALIDATION_FAILED',
          fields: errors.map((e) => e.property),
        }),
    }),
  );
  app.useGlobalFilters(new AllExceptionsFilter());
  const config  = app.get(ConfigService);
  const port    = config.get<number>('PORT', 3000);
  const nodeEnv = config.get<string>('NODE_ENV');
  await app.listen(port);
  
  logger.log(`Application listening on port: ${port} ⇨ ${nodeEnv}`);
}


void bootstrap();
