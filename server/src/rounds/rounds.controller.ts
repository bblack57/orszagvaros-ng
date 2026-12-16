import { RoundsService }  from '@/rounds/rounds.service';
import { RoomsGateway }   from '@/rooms/rooms.gateway';
import { Round }          from '@/rounds/round.entity';
import { CurrentUserId }  from '@/auth/current-user-id.decorator';
import { Controller, Get, HttpCode, Param, Post } from '@nestjs/common';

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

  @Get('current')
  async current(@CurrentUserId() userId: string, @Param('code') code: string) {
    const round = await this.roundsService.current(code, userId);
    return round ? this.toDto(round) : null;
  }

  private toDto(round: Round) {
    return { id: round.id, number: round.number, spinnerId: round.spinnerId, letter: round.letter, status: round.status };
  }

}
