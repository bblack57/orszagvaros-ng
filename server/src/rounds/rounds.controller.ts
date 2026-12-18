import { RoomsGateway }     from '@/rooms/rooms.gateway';
import { Round }            from '@/rounds/round.entity';
import { RoundsService }    from '@/rounds/rounds.service';
import { SetVerdictDto }    from '@/rounds/dto/set-verdict.dto';
import { SubmitAnswersDto } from '@/rounds/dto/submit-answers.dto';
import { CurrentUserId }    from '@/auth/current-user-id.decorator';
import { Body, Controller, Get, HttpCode, Param, Patch, Post } from '@nestjs/common';

@Controller('rooms/:code/rounds')
export class RoundsController {
  constructor(
    private readonly roundsService: RoundsService,
    private readonly roomsGateway: RoomsGateway,
  ) {}

  @Post()
  async spin(@CurrentUserId() userId: string, @Param('code') code: string) {
    const round = await this.roundsService.spin(code, userId);
    this.roomsGateway.emitToRoom(code.toUpperCase(), 'round:spinning', this.toDto(round));
    await this.roomsGateway.notifyUpdated(code.toUpperCase());
    return this.toDto(round);
  }

  @Post('current/stop')
  @HttpCode(200)
  async stop(@CurrentUserId() userId: string, @Param('code') code: string) {
    const round = await this.roundsService.stop(code, userId);
    this.roomsGateway.emitToRoom(code.toUpperCase(), 'round:started', this.toDto(round));
    return this.toDto(round);
  }

  @Post('current/answers')
  @HttpCode(200)
  async submit(@CurrentUserId() userId: string, @Param('code') code: string, @Body() dto: SubmitAnswersDto) {
    const roomCode = code.toUpperCase();
    const { round, submittedIds, finished } = await this.roundsService.submit(code, userId, dto.answers);

    this.roomsGateway.emitToRoom(roomCode, 'round:progress', { submittedIds });
    if (finished) {
      this.roomsGateway.emitToRoom(roomCode, 'round:finished', this.toDto(round));
      await this.roomsGateway.notifyUpdated(roomCode);
    }
    return { submittedIds };
  }

  @Post('current/finish')
  @HttpCode(200)
  async finish(@CurrentUserId() userId: string, @Param('code') code: string) {
    const roomCode = code.toUpperCase();
    const round = await this.roundsService.finish(code, userId);

    this.roomsGateway.emitToRoom(roomCode, 'round:finished', this.toDto(round));
    await this.roomsGateway.notifyUpdated(roomCode);
    return this.toDto(round);
  }

  @Post('current/abort')
  @HttpCode(204)
  async abort(@CurrentUserId() userId: string, @Param('code') code: string): Promise<void> {
    const roomCode = code.toUpperCase();
    await this.roundsService.abort(code, userId);
    this.roomsGateway.emitToRoom(roomCode, 'round:aborted');
    await this.roomsGateway.notifyUpdated(roomCode);
  }

  @Get('current')
  async current(@CurrentUserId() userId: string, @Param('code') code: string) {
    const round = await this.roundsService.current(code, userId);
    return round ? this.toDto(round) : null;
  }

  @Get('current/results')
  results(@CurrentUserId() userId: string, @Param('code') code: string) {
    return this.roundsService.results(code, userId);
  }

  @Get('history')
  history(@CurrentUserId() userId: string, @Param('code') code: string) {
    return this.roundsService.history(code, userId);
  }

  @Patch('current/answers/:userId')
  @HttpCode(204)
  async setVerdict(
    @CurrentUserId() userId: string,
    @Param('code') code: string,
    @Param('userId') targetId: string,
    @Body() dto: SetVerdictDto,
  ): Promise<void> {
    await this.roundsService.setVerdict(code, userId, targetId, dto.category, dto.valid);
    this.roomsGateway.emitToRoom(code.toUpperCase(), 'round:rescored');
  }

  @Post('current/close')
  @HttpCode(200)
  async closeScoring(@CurrentUserId() userId: string, @Param('code') code: string) {
    const round = await this.roundsService.closeScoring(code, userId);
    this.roomsGateway.emitToRoom(code.toUpperCase(), 'round:scored', this.toDto(round));
    return this.toDto(round);
  }

  private toDto(round: Round) {
    return {
      id: round.id, number: round.number, spinnerId: round.spinnerId,
      letter: round.letter, status: round.status, scoredAt: round.scoredAt,
    };
  }

}
