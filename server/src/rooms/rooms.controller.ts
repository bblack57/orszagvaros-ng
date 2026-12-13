import { RoomsService }     from '@/rooms/rooms.service';
import { JoinRoomDto }      from '@/rooms/dto/join-room.dto';
import { CurrentUserId }    from '@/auth/current-user-id.decorator';
import { Body, Controller, Get, HttpCode, Param, Post } from '@nestjs/common';

@Controller('rooms')
export class RoomsController {
  constructor(private readonly roomsService: RoomsService) {}

  @Post()
  async create(@CurrentUserId() userId: string) {
    const room = await this.roomsService.create(userId);
    return { id: room.id, code: room.code, status: room.status };
  }

  @Post('join')
  @HttpCode(200)
  async join(@CurrentUserId() userId: string, @Body() dto: JoinRoomDto) {
    const room = await this.roomsService.join(dto.code, userId);
    return { id: room.id, code: room.code, status: room.status };
  }

  @Get(':code')
  getOne(@CurrentUserId() userId: string, @Param('code') code: string) {
    return this.roomsService.getForMember(code.toUpperCase(), userId);
  }

  @Post(':code/leave') 
  @HttpCode(204)
  async leave(@CurrentUserId() userId: string, @Param('code') code: string): Promise<void> {
    await this.roomsService.leave(code.toUpperCase(), userId);
  }

}
