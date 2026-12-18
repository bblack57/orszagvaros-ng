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
  scoredAt: string | null;
}

// egyezzen: server/src/rounds/rounds.service.ts → results()
export interface RoundResult {
  userId:   string;
  username: string | null;
  answers:  Record<string, string>;
  scores:   Record<string, number>;
  total:    number;
  overrides: Record<string, boolean>;
  aiRejected: string[];
}

// egyezzen: server/src/rounds/rounds.service.ts → history()
export interface HistoryItem {
  roundId:    string;
  number:     number;
  letter:     string;
  answers:    Record<string, string>;
  scores:     Record<string, number>;
  total:      number;
  overrides:  Record<string, boolean>;
  aiRejected: string[];
}

@Service()
export class RoundApi {
  private readonly http = inject(HttpClient);

  current(code: string) {
    return this.http.get<Round | null>(`/api/rooms/${code}/rounds/current`);
  }

  results(code: string) {
    return this.http.get<RoundResult[]>(`/api/rooms/${code}/rounds/current/results`);
  }

  history(code: string) {
    return this.http.get<HistoryItem[]>(`/api/rooms/${code}/rounds/history`);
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

  setVerdict(code: string, userId: string, category: string, valid: boolean | null) {
    return this.http.patch<void>(`/api/rooms/${code}/rounds/current/answers/${userId}`, { category, valid });
  }

  closeScoring(code: string) {
    return this.http.post<Round>(`/api/rooms/${code}/rounds/current/close`, {});
  }
  
}
