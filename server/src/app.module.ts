import { AppService }       from '@/app.service';
import { Module }           from '@nestjs/common';
import { AppController }    from '@/app.controller';
import { CategoriesModule } from '@/categories/categories.module';
import { LettersModule }    from '@/letters/letters.module';

@Module({
  imports: [CategoriesModule, LettersModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
