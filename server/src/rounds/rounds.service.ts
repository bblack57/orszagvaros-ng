import { In, IsNull, Not, Repository }  from 'typeorm';
import { AiService }                    from '@/ai/ai.service';
import { InjectRepository }             from '@nestjs/typeorm';
import { RoomStatus }                   from '@/rooms/room.entity';
import { RoomsService }                 from '@/rooms/rooms.service';
import { RoomsGateway }                 from '@/rooms/rooms.gateway';
import { Round, RoundStatus }           from '@/rounds/round.entity';
import { ScoringService }               from '@/rounds/scoring.service';
import { Letter, LettersService }       from '@/letters/letters.service';
import { RoundAnswer }                  from '@/rounds/round-answer.entity';
import { CATEGORIES, Category }         from '@/categories/categories.service';
import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';


@Injectable()
export class RoundsService {
  constructor(
    @InjectRepository(Round) private readonly roundsRepo: Repository<Round>,
    @InjectRepository(RoundAnswer) private readonly answersRepo: Repository<RoundAnswer>,
    private readonly aiService: AiService,
    private readonly roomsService: RoomsService,
    private readonly roomsGateway: RoomsGateway,
    private readonly lettersService: LettersService,
    private readonly scoringService: ScoringService,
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

  private cleanAnswers(raw: Record<string, unknown>): Partial<Record<Category, string>> {
    const result: Partial<Record<Category, string>> = {};
    for (const c of CATEGORIES) {
      const value = raw[c];
      if (typeof value === 'string')
        result[c] = value.trim().slice(0, 50);
    }
    return result;
  }

  private async finishRound(round: Round): Promise<Round> {
    round.status  = RoundStatus.Finished;
    round.endedAt = new Date();
    await this.roomsService.setStatus(round.roomId, RoomStatus.Lobby);
    const saved = await this.roundsRepo.save(round);
    await this.scoreRound(saved);
    this.startAiCheck(saved);
    return saved;
  }

  async scoreRound(round: Round): Promise<void> {
    const room       = await this.roomsService.getById(round.roomId);
    const answers    = await this.answersRepo.findBy({ roundId: round.id });
    const letter     = round.letter ?? '';
    const candidates = this.scoringService.candidates(letter, room.language, answers);
    const ai         = await this.aiService.check(room.language, candidates, false);
    const results    = this.scoringService.score(letter, room.language, answers, ai);

    for (const r of results)
      await this.answersRepo.update({ roundId: round.id, userId: r.userId }, { scores: r.scores, total: r.total });
  }

  private async checkWithAi(round: Round): Promise<void> {
    const room       = await this.roomsService.getById(round.roomId);
    const answers    = await this.answersRepo.findBy({ roundId: round.id });
    const candidates = this.scoringService.candidates(round.letter ?? '', room.language, answers);
    const ai         = await this.aiService.check(room.language, candidates);
    if (!ai.size) return;

    await this.scoreRound(round);
    this.roomsGateway.emitToRoom(room.code, 'round:rescored');
  }

  private startAiCheck(round: Round): void {
    this.checkWithAi(round).catch((err) => console.error('AI-ellenőrzés hiba:', err));
  }

  async spin(code: string, userId: string): Promise<Round> {
    const room = await this.roomsService.getForMember(code.toUpperCase(), userId);

    const inProgress = await this.roundsRepo.existsBy({
      roomId: room.id,
      status: In([RoundStatus.Spinning, RoundStatus.Playing]),
    });
    if (inProgress)
      throw new ConflictException({ code: 'ROUND_IN_PROGRESS' });

    const unscored = await this.roundsRepo.existsBy({
      roomId: room.id,
      status: RoundStatus.Finished,
      scoredAt: IsNull(),
    });
    if (unscored)
      throw new ConflictException({ code: 'SCORING_NOT_CLOSED' });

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

  async results(code: string, userId: string) {
    const room  = await this.roomsService.getForMember(code.toUpperCase(), userId);
    const round = await this.roundsRepo.findOne({ where: { roomId: room.id }, order: { number: 'DESC' } });

    if (!round || round.status !== RoundStatus.Finished)
      return [];

    const answers = await this.answersRepo.find({
      where: room.hostId === userId && !round.scoredAt ? { roundId: round.id } : { roundId: round.id, userId },
      relations: { user: true },
      order: { total: 'DESC' },
    });

    const letter     = round.letter ?? '';
    const candidates = this.scoringService.candidates(letter, room.language, answers);
    const ai         = await this.aiService.check(room.language, candidates, false);

    return answers.map((a) => ({
      userId:   a.userId,
      username: a.user.username,
      answers:  a.answers,
      scores:   a.scores ?? {},
      total:    a.total ?? 0,
      overrides: a.overrides,
      aiRejected: this.scoringService.rejectedByAi(letter, room.language, a, ai),
    }));
  }

  async history(code: string, userId: string) {
    const room = await this.roomsService.getForMember(code.toUpperCase(), userId);
    const rows = await this.answersRepo.find({
      where: { userId, round: { roomId: room.id, status: RoundStatus.Finished } },
      relations: { round: true },
      order: { round: { number: 'DESC' } },
      take: 20,
    });

    const candidates = rows.flatMap((a) => this.scoringService.candidates(a.round.letter ?? '', room.language, [a]));
    const ai         = await this.aiService.check(room.language, candidates, false);

    return rows.map((a) => ({
      roundId:    a.roundId,
      number:     a.round.number,
      letter:     a.round.letter ?? '',
      answers:    a.answers,
      scores:     a.scores ?? {},
      total:      a.total ?? 0,
      overrides:  a.overrides,
      aiRejected: this.scoringService.rejectedByAi(a.round.letter ?? '', room.language, a, ai),
    }));
  }

  async submit(code: string, userId: string, raw: Record<string, unknown>) {
    const room  = await this.roomsService.getForMember(code.toUpperCase(), userId);
    const round = await this.roundsRepo.findOne({ where: { roomId: room.id }, order: { number: 'DESC' } });

    if (!round || round.status === RoundStatus.Spinning)
      throw new ConflictException({ code: 'NO_ACTIVE_ROUND' });

    if (await this.answersRepo.existsBy({ roundId: round.id, userId }))
      throw new ConflictException({ code: 'ALREADY_SUBMITTED' });

    await this.answersRepo.save({ roundId: round.id, userId, answers: this.cleanAnswers(raw) });

    const answers      = await this.answersRepo.find({ where: { roundId: round.id }, select: { userId: true } });
    const submittedIds = answers.map((a) => a.userId);

    let finished = false;
    if (round.status === RoundStatus.Playing) {
      const onlineIds = await this.roomsGateway.onlineIds(room.code);
      if (onlineIds.every((id) => submittedIds.includes(id))) {
        await this.finishRound(round);
        finished = true;
      }
    }

    if (round.status === RoundStatus.Finished && !finished) {
      await this.scoreRound(round);
      this.startAiCheck(round);
    }

    return { round, submittedIds, finished };
  }

  async finish(code: string, userId: string): Promise<Round> {
    const room  = await this.roomsService.getForMember(code.toUpperCase(), userId);
    if (room.hostId !== userId)
      throw new ForbiddenException({ code: 'ROOM_HOST_ONLY' });
    const round = await this.roundsRepo.findOneBy({ roomId: room.id, status: RoundStatus.Playing });
    if (!round)
      throw new ConflictException({ code: 'NO_ACTIVE_ROUND' });

    return this.finishRound(round);
  }

  async abort(code: string, userId: string): Promise<void> {
    const room  = await this.roomsService.getForMember(code.toUpperCase(), userId);
    if (room.hostId !== userId)
      throw new ForbiddenException({ code: 'ROOM_HOST_ONLY' });

    const round = await this.roundsRepo.findOneBy({
      roomId: room.id,
      status: In([RoundStatus.Spinning, RoundStatus.Playing]),
    });
    if (!round)
      throw new ConflictException({ code: 'NO_ACTIVE_ROUND' });

    await this.roundsRepo.delete({ id: round.id });
    await this.roomsService.setStatus(room.id, RoomStatus.Lobby);
  }

  private async scoringRound(code: string, userId: string): Promise<Round> {
    const room = await this.roomsService.getForMember(code.toUpperCase(), userId);
    if (room.hostId !== userId)
      throw new ForbiddenException({ code: 'ROOM_HOST_ONLY' });

    const round = await this.roundsRepo.findOne({ where: { roomId: room.id }, order: { number: 'DESC' } });
    if (!round || round.status !== RoundStatus.Finished || round.scoredAt)
      throw new ConflictException({ code: 'NO_OPEN_SCORING' });
    return round;
  }

  async setVerdict(code: string, userId: string, targetId: string, category: Category, valid: boolean | null): Promise<void> {
    const round  = await this.scoringRound(code, userId);
    const answer = await this.answersRepo.findOneBy({ roundId: round.id, userId: targetId });
    if (!answer)
      throw new NotFoundException({ code: 'ANSWER_NOT_FOUND' });

    const overrides = { ...answer.overrides };
    if (valid === null) delete overrides[category];
    else overrides[category] = valid;

    await this.answersRepo.update({ roundId: round.id, userId: targetId }, { overrides });
    await this.scoreRound(round);
  }

  async closeScoring(code: string, userId: string): Promise<Round> {
    const round = await this.scoringRound(code, userId);
    round.scoredAt = new Date();
    return this.roundsRepo.save(round);
  }

}
