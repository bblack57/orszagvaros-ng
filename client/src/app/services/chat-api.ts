import { Service, inject } from '@angular/core';
import { HttpClient }      from '@angular/common/http';

// egyezzen: server/src/chat/chat.service.ts (ChatMessageDto)
export interface ChatMessage {
  id:        string;
  userId:    string;
  username:  string | null;
  text:      string;
  createdAt: string;
}

@Service()
export class ChatApi {
  private readonly http = inject(HttpClient);

  list(code: string) {
    return this.http.get<ChatMessage[]>(`/api/rooms/${code}/messages`);
  }

  send(code: string, text: string) {
    return this.http.post<ChatMessage>(`/api/rooms/${code}/messages`, { text });
  }

}
