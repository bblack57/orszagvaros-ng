import { RoomsService }     from '@/rooms/rooms.service';
import { RoomsGateway }     from '@/rooms/rooms.gateway';
import { JoinRoomDto }      from '@/rooms/dto/join-room.dto';
import { CreateRoomDto }    from '@/rooms/dto/create-room.dto'
import { CurrentUserId }    from '@/auth/current-user-id.decorator';
import { Body, Controller, Delete, Get, HttpCode, Param, Post } from '@nestjs/common';

@Controller('rooms')
export class RoomsController {
  constructor(
    private readonly roomsService: RoomsService,
    private readonly roomsGateway: RoomsGateway
  ) {}

  @Post()
  async create(@CurrentUserId() userId: string, @Body() dto: CreateRoomDto) {
    const room = await this.roomsService.create(userId, dto.name);
    return { id: room.id, code: room.code, name: room.name, status: room.status, hostId: room.hostId };
  }

  @Post('join')
  @HttpCode(200)
  async join(@CurrentUserId() userId: string, @Body() dto: JoinRoomDto) {
    const room = await this.roomsService.join(dto.code, userId);
    await this.roomsGateway.notifyUpdated(room.code);
    return { id: room.id, code: room.code, name: room.name, status: room.status, hostId: room.hostId };
  }

  @Get('mine')
  mine(@CurrentUserId() userId: string) {
    return this.roomsService.findForMember(userId);
  }

  @Get(':code')
  getOne(@CurrentUserId() userId: string, @Param('code') code: string) {
    return this.roomsService.getForMember(code.toUpperCase(), userId);
  }

  @Post(':code/leave') 
  @HttpCode(204)
  async leave(@CurrentUserId() userId: string, @Param('code') code: string): Promise<void> {
    await this.roomsService.leave(code.toUpperCase(), userId);
    await this.roomsGateway.notifyUpdated(code.toUpperCase())
  }

  @Delete(':code')
  @HttpCode(204)
  async remove(@CurrentUserId() userId: string, @Param('code') code: string): Promise<void> {
    await this.roomsService.remove(code.toUpperCase(), userId);
    this.roomsGateway.notifyDeleted(code.toUpperCase());
  }

}
