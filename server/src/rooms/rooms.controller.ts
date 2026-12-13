import { Controller, Post } from '@nestjs/common';
import { RoomsService }     from '@/rooms/rooms.service';
import { CurrentUserId }    from '@/auth/current-user-id.decorator';

@Controller('rooms')
export class RoomsController {
  constructor(private readonly roomsService: RoomsService) {}

  @Post()
  async create(@CurrentUserId() userId: string) {
    const room = await this.roomsService.create(userId);
    return { id: room.id, code: room.code, status: room.status };
  }

}
