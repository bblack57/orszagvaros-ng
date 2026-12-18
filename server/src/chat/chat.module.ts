import { Module }          from '@nestjs/common';
import { TypeOrmModule }   from '@nestjs/typeorm';
import { RoomsModule }     from '@/rooms/rooms.module';
import { ChatService }     from '@/chat/chat.service';
import { ChatController }  from '@/chat/chat.controller';
import { ChatMessage }     from '@/chat/chat-message.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ChatMessage]), RoomsModule],
  providers: [ChatService],
  controllers: [ChatController],
})

export class ChatModule {}
