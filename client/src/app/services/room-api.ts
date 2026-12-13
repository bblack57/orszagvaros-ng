import { Injectable, inject } from '@angular/core';
import { HttpClient }         from '@angular/common/http';

export type RoomStatus = 'lobby' | 'playing' | 'finished';

export interface RoomSummary {
  id: string;
  code: string;
  status: RoomStatus;
}

export interface RoomMember {
  id: string;
  username: string | null;
}

export interface RoomDetails extends RoomSummary {
  hostId: string;
  members: RoomMember[];
}

@Injectable({ providedIn: 'root' })
export class RoomApi {
  private readonly http = inject(HttpClient);

  create() {
    return this.http.post<RoomSummary>('/api/rooms', {});
  }

  join(code: string) {
    return this.http.post<RoomSummary>('/api/rooms/join', { code });
  }

  get(code: string) {
    return this.http.get<RoomDetails>(`/api/rooms/${code}`);
  }

  leave(code: string) {
    return this.http.post<void>(`/api/rooms/${code}/leave`, {});
  }

}
