import { TypeOrmModule }  from '@nestjs/typeorm';
import { Module }         from '@nestjs/common';
import { Round }          from '@/rounds/round.entity';
import { RoundAnswer }    from '@/rounds/round-answer.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Round, RoundAnswer])],
  providers: [],
  controllers: [],
})

export class RoundsModule {


}
