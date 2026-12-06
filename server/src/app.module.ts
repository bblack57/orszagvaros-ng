//  src/app.module.ts
import { ConfigModule }         from '@nestjs/config';
import { AppService }           from '@/app.service';
import { Module }               from '@nestjs/common';
import { AppController }        from '@/app.controller';
import { CategoriesModule }     from '@/categories/categories.module';
import { LettersModule }        from '@/letters/letters.module';
import { envValidationSchema }  from '@/config/env.validation';



@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: envValidationSchema,
    }),
    CategoriesModule,
    LettersModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})

export class AppModule {}
