import { Repository }       from 'typeorm';
import { Injectable }       from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { RoomsService }     from '@/rooms/rooms.service';
import { ChatMessage }      from '@/chat/chat-message.entity';

export interface ChatMessageDto {
  id:        string;
  userId:    string;
  username:  string | null;
  text:      string;
  createdAt: Date;
}

const HISTORY_LIMIT = 50;

@Injectable()
export class ChatService {
  constructor(
    @InjectRepository(ChatMessage) private readonly messagesRepo: Repository<ChatMessage>,
    private readonly roomsService: RoomsService,
  ) {}

  async list(code: string, userId: string): Promise<ChatMessageDto[]> {
    const room     = await this.roomsService.getForMember(code.toUpperCase(), userId);
    const messages = await this.messagesRepo.find({
      where: { roomId: room.id },
      relations: { user: true },
      order: { createdAt: 'DESC' },
      take: HISTORY_LIMIT,
    });
    return messages.reverse().map((m) => this.toDto(m, m.user.username));
  }

  async send(code: string, userId: string, text: string): Promise<{ roomCode: string; message: ChatMessageDto }> {
    const room    = await this.roomsService.getForMember(code.toUpperCase(), userId);
    const message = await this.messagesRepo.save({ roomId: room.id, userId, text });
    const author  = room.members.find((m) => m.id === userId);
    return { roomCode: room.code, message: this.toDto(message, author?.username ?? null) };
  }

  private toDto(m: ChatMessage, username: string | null): ChatMessageDto {
    return { id: m.id, userId: m.userId, username, text: m.text, createdAt: m.createdAt };
  }

}
