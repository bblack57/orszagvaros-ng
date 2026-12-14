import { catchError, of, tap }  from 'rxjs';
import { HttpClient }           from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';

export interface CurrentUser {
  id: string;
  email: string;
  username: string | null;
}

@Injectable({ providedIn: 'root' })
export class Auth {
  private readonly http = inject(HttpClient);

  readonly user = signal<CurrentUser | null>(null);
  readonly isLoggedIn = computed(() => this.user() !== null);

  loadMe() {
    return this.http.get<CurrentUser>('/api/auth/me').pipe(
      tap((user) => this.user.set(user)),
      catchError(() => {
        this.user.set(null);
        return of(null);
      }),
    );
  }

  requestOtp(email: string) {
    return this.http.post<void>('/api/auth/otp/request', { email });
  }

  verifyOtp(email: string, code: string) {
    return this.http
      .post<CurrentUser>('/api/auth/otp/verify', { email, code })
      .pipe(tap((user) => this.user.set(user)));
  }

  updateUsername(username: string) {
    return this.http
      .patch<CurrentUser>('/api/users/me', { username })
      .pipe(tap((user) => this.user.set(user)));
  }

  logout() {
    this.http.post<void>('/api/auth/logout', {}).subscribe(() => this.user.set(null));
  }

}
