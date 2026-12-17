import { TypeOrmModule }    from '@nestjs/typeorm';
import { Module }           from '@nestjs/common';
import { RoomsModule }      from '@/rooms/rooms.module';
import { Round }            from '@/rounds/round.entity';
import { RoundsService }    from '@/rounds/rounds.service';
import { LettersModule }    from '@/letters/letters.module';
import { ScoringService }   from '@/rounds/scoring.service';
import { RoundsController } from '@/rounds/rounds.controller';
import { RoundAnswer }      from '@/rounds/round-answer.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Round, RoundAnswer]), RoomsModule, LettersModule],
  providers: [RoundsService, ScoringService],
  controllers: [RoundsController],
})

export class RoundsModule {


}
