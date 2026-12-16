import { Injectable, inject } from '@angular/core';
import { HttpClient }         from '@angular/common/http';

// egyezzen: server/src/roooms/room.entity.ts (RoomStatus)
export type RoomStatus = 'lobby' | 'playing' | 'finished';

export interface RoomSummary {
  id: string;
  code: string;
  hostId: string;
  name: string | null;
  status: RoomStatus;
}

export interface RoomMember {
  id: string;
  username: string | null;
}

export interface RoomDetails extends RoomSummary {
  members: RoomMember[];
  onlineIds?: string[];
}

@Injectable({ providedIn: 'root' })
export class RoomApi {
  private readonly http = inject(HttpClient);

  create(name?: string) {
    return this.http.post<RoomSummary>('/api/rooms', { name }) ;
  }

  join(code: string) {
    return this.http.post<RoomSummary>('/api/rooms/join', { code });
  }

  mine() {
    return this.http.get<RoomSummary[]>('/api/rooms/mine');
  }

  get(code: string) {
    return this.http.get<RoomDetails>(`/api/rooms/${code}`);
  }

  leave(code: string) {
    return this.http.post<void>(`/api/rooms/${code}/leave`, {});
  }

  remove(code: string) {
    return this.http.delete<void>(`/api/rooms/${code}`);
  }

}
