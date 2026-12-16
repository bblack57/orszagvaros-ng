import { In, IsNull, Not, Repository }  from 'typeorm';
import { InjectRepository }             from '@nestjs/typeorm';
import { RoomStatus }                   from '@/rooms/room.entity';
import { RoomsService }                 from '@/rooms/rooms.service';
import { RoomsGateway }                 from '@/rooms/rooms.gateway';
import { Round, RoundStatus }           from '@/rounds/round.entity';
import { Letter, LettersService }       from '@/letters/letters.service';
import { ConflictException, ForbiddenException, Injectable } from '@nestjs/common';


@Injectable()
export class RoundsService {
  constructor(
    @InjectRepository(Round) private readonly roundsRepo: Repository<Round>,
    private readonly roomsService: RoomsService,
    private readonly roomsGateway: RoomsGateway,
    private readonly lettersService: LettersService,
  ) {}

  private async nextSpinnerId(roomId: string, code: string, memberIds: string[]): Promise<string | null> {
    const onlineIds = await this.roomsGateway.onlineIds(code);
    const last = await this.roundsRepo.findOne({ where: { roomId }, order: { number: 'DESC' } });
    const start = last ? memberIds.indexOf(last.spinnerId) + 1 : 0;

    for (let i = 0; i < memberIds.length; i++) {
      const id = memberIds[(start + i) % memberIds.length];
      if (onlineIds.includes(id)) return id;
    }
    return null;
  }

  async spin(code: string, userId: string): Promise<Round> {
    const room = await this.roomsService.getForMember(code.toUpperCase(), userId);

    const inProgress = await this.roundsRepo.existsBy({
      roomId: room.id,
      status: In([RoundStatus.Spinning, RoundStatus.Playing]),
    });
    if (inProgress)
      throw new ConflictException({ code: 'ROUND_IN_PROGRESS' });

    const spinnerId = await this.nextSpinnerId(room.id, room.code, room.members.map((m) => m.id));
    if (spinnerId !== userId)
      throw new ForbiddenException({ code: 'NOT_YOUR_TURN' });

    const number = (await this.roundsRepo.countBy({ roomId: room.id })) + 1;
    const round  = await this.roundsRepo.save({ roomId: room.id, number, spinnerId });
    await this.roomsService.setStatus(room.id, RoomStatus.Playing);

    return round;
  }

  async stop(code: string, userId: string): Promise<Round> {
    const room = await this.roomsService.getForMember(code.toUpperCase(), userId);

    const round = await this.roundsRepo.findOneBy({ roomId: room.id, status: RoundStatus.Spinning });
    if (!round)
      throw new ConflictException({ code: 'NO_SPINNING_ROUND' });

    if (round.spinnerId !== userId)
      throw new ForbiddenException({ code: 'NOT_YOUR_TURN' });

    const used = await this.roundsRepo.find({
      where: { roomId: room.id, letter: Not(IsNull()) },
      select: { letter: true },
    });
    const { key } = this.lettersService.draw(used.map((r) => r.letter as Letter));

    round.letter    = key;
    round.status    = RoundStatus.Playing;
    round.startedAt = new Date();
    return this.roundsRepo.save(round);
  }

  async current(code: string, userId: string): Promise<Round | null> {
    const room = await this.roomsService.getForMember(code.toUpperCase(), userId);
    return this.roundsRepo.findOne({ where: { roomId: room.id }, order: { number: 'DESC' } });
  }

}
