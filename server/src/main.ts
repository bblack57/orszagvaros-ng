//  src/main.ts
import { NestFactory }            from '@nestjs/core';
import { AppModule }              from '@/app.module';
import { ConfigService }          from '@nestjs/config';
import { Logger, ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const logger  = new Logger('Bootstrap');
  const app     = await NestFactory.create(AppModule);
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  const config  = app.get(ConfigService);
  const port    = config.get<number>('PORT', 3000);
  const nodeEnv = config.get<string>('NODE_ENV');
  await app.listen(port);
  
  logger.log(`Application listening on port: ${port} ⇨ ${nodeEnv}`);
}


void bootstrap();
