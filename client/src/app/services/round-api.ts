import { Service, inject } from '@angular/core';
import { HttpClient }      from '@angular/common/http';

// egyezzen: server/src/rounds/round.entity.ts (RoundStatus)
export type RoundStatus = 'spinning' | 'playing' | 'finished';

export interface Round {
  id: string;
  number: number;
  spinnerId: string;
  letter: string | null;
  status: RoundStatus;
}

@Service()
export class RoundApi {
  private readonly http = inject(HttpClient);

  current(code: string) {
    return this.http.get<Round | null>(`/api/rooms/${code}/rounds/current`);
  }

  spin(code: string) {
    return this.http.post<Round>(`/api/rooms/${code}/rounds`, {});
  }

  stop(code: string) {
    return this.http.post<Round>(`/api/rooms/${code}/rounds/current/stop`, {});
  }

  submit(code: string, answers: Record<string, string>) {
    return this.http.post<{ submittedIds: string[] }>(`/api/rooms/${code}/rounds/current/answers`, { answers });
  }

  finish(code: string) {
    return this.http.post<Round>(`/api/rooms/${code}/rounds/current/finish`, {});
  }

  abort(code: string) {
    return this.http.post<void>(`/api/rooms/${code}/rounds/current/abort`, {});
  }
  
}
