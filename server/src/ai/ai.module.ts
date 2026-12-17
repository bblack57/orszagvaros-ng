import { Module }        from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AiService }     from '@/ai/ai.service';
import { AnswerCheck }   from '@/ai/answer-check.entity';

@Module({
  imports: [TypeOrmModule.forFeature([AnswerCheck])],
  providers: [AiService],
  exports: [AiService],
})
export class AiModule {}
