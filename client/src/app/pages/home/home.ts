import { Component, inject, signal }        from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink }               from '@angular/router';
import { TranslatePipe }                    from '@ngx-translate/core';
import { Auth }                             from '@/app/services/auth';
import { RoomApi }                          from '@/app/services/room-api';

@Component({
  selector: 'app-home',
  imports: [TranslatePipe, RouterLink, ReactiveFormsModule],
  templateUrl: './home.html',
})
export class Home {
  private readonly auth     = inject(Auth);
  private readonly router   = inject(Router);
  private readonly roomApi  = inject(RoomApi);

  protected readonly loading  = signal(false);
  protected readonly joinCode = new FormControl('', { nonNullable: true });
  protected readonly roomName = new FormControl('', { nonNullable: true });

  protected createRoom() {
    if (!this.auth.isLoggedIn()) {
      this.router.navigateByUrl('/login');
      return;
    }
    this.loading.set(true);
    this.roomApi.create(this.roomName.value).subscribe({
      next: (room) => this.router.navigate(['/room', room.code]),
      error: () => this.loading.set(false),
    });
  }

  protected joinRoom() {
    if (!this.auth.isLoggedIn()) {
      this.router.navigateByUrl('/login');
      return;
    }

    const code = this.joinCode.value.trim().toUpperCase();
    if (code === '') return;
    this.router.navigateByUrl(`/join/${code}`);
  }

}
