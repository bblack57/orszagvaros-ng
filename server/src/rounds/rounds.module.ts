import { TypeOrmModule }    from '@nestjs/typeorm';
import { AiModule }         from '@/ai/ai.module';
import { Module }           from '@nestjs/common';
import { RoomsModule }      from '@/rooms/rooms.module';
import { Round }            from '@/rounds/round.entity';
import { RoundsService }    from '@/rounds/rounds.service';
import { LettersModule }    from '@/letters/letters.module';
import { ScoringService }   from '@/rounds/scoring.service';
import { RoundsController } from '@/rounds/rounds.controller';
import { RoundAnswer }      from '@/rounds/round-answer.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Round, RoundAnswer]), RoomsModule, LettersModule, AiModule],
  providers: [RoundsService, ScoringService],
  controllers: [RoundsController],
})

export class RoundsModule {


}
