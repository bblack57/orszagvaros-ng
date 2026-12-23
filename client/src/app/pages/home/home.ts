import { Component, inject, OnInit, signal }  from '@angular/core';
import { FormControl, ReactiveFormsModule }   from '@angular/forms';
import { Router, RouterLink }                 from '@angular/router';
import { TranslatePipe }                      from '@ngx-translate/core';
import { Auth }                               from '@/app/services/auth';
import { RoomApi, RoomSummary }               from '@/app/services/room-api';
import { InView }                             from '@/app/directives/in-view';

@Component({
  selector: 'app-home',
  imports: [InView, TranslatePipe, RouterLink, ReactiveFormsModule],
  templateUrl: './home.html',
})
export class Home implements OnInit {
  private readonly router   = inject(Router);
  private readonly roomApi  = inject(RoomApi);
  
  protected readonly auth     = inject(Auth);
  protected readonly loading  = signal(false);
  protected readonly myRooms  = signal<RoomSummary[]>([]);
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

  // WebSocket után: ha játszanak benne → 'success', ha nem → 'warning'
  protected roomColor(room: RoomSummary): string {
    return room.hostId === this.auth.user()?.id ? 'primary' : 'secondary';
  }

  ngOnInit() {
    if (!this.auth.isLoggedIn()) return;

    this.roomApi.mine().subscribe({
      next: (rooms) => this.myRooms.set(rooms),
    });
  }

}
