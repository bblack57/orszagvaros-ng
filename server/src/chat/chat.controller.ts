import { Throttle }        from '@nestjs/throttler';
import { RoomsGateway }    from '@/rooms/rooms.gateway';
import { ChatService }     from '@/chat/chat.service';
import { SendMessageDto }  from '@/chat/dto/send-message.dto';
import { CurrentUserId }   from '@/auth/current-user-id.decorator';
import { Body, Controller, Get, Param, Post } from '@nestjs/common';

@Controller('rooms/:code/messages')
export class ChatController {
  constructor(
    private readonly chatService: ChatService,
    private readonly roomsGateway: RoomsGateway,
  ) {}

  @Get()
  list(@CurrentUserId() userId: string, @Param('code') code: string) {
    return this.chatService.list(code, userId);
  }

  @Post()
  @Throttle({ default: { limit: 30, ttl: 60_000 } })
  async send(@CurrentUserId() userId: string, @Param('code') code: string, @Body() dto: SendMessageDto) {
    const { roomCode, message } = await this.chatService.send(code, userId, dto.text);
    this.roomsGateway.emitToRoom(roomCode, 'chat:message', message);
    return message;
  }

}
