//  client/src/app/services/invite.ts
import { Injectable } from '@angular/core';

const KEY = 'pending_room';

@Injectable({ providedIn: 'root' })
export class Invite {
  save(code: string) {
    sessionStorage.setItem(KEY, code);
  }

  nextUrl(): string {
    const code = sessionStorage.getItem(KEY);
    sessionStorage.removeItem(KEY);
    return code ? `/join/${encodeURIComponent(code)}` : '/';
  }

}
