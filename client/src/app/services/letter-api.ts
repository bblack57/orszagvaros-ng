//  client/src/app/services/letter-api.ts
import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class LetterApi {
  private readonly http = inject(HttpClient);

  draw(exclude: string[] = []) {
    return this.http.post<{ key: string }>('/api/letters/draw', { exclude });
  }

  getAll() {
    return this.http.get<string[]>('/api/letters');
}

}
