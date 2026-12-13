import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { Auth } from '@/app/services/auth';
import { RoomApi } from '@/app/services/room-api';

@Component({
  selector: 'app-home',
  imports: [TranslatePipe, RouterLink],
  templateUrl: './home.html',
})
export class Home {
  private readonly auth = inject(Auth);
  private readonly roomApi = inject(RoomApi);
  private readonly router = inject(Router);

  protected readonly loading = signal(false);

  protected createRoom() {
    if (!this.auth.isLoggedIn()) {
      this.router.navigateByUrl('/login');
      return;
    }
    this.loading.set(true);
    this.roomApi.create().subscribe({
      next: (room) => this.router.navigate(['/room', room.code]),
      error: () => this.loading.set(false),
    });
  }

}
