//  src/letters/letters.module.ts
import { Module }             from '@nestjs/common';
import { LettersService }     from '@/letters/letters.service';
import { LettersController }  from '@/letters/letters.controller';

@Module({
  providers: [LettersService],
  controllers: [LettersController]
})
export class LettersModule {}
