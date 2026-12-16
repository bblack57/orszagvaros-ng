//  client/src/app/pages/room/room.ts
import { Router }               from '@angular/router';
import { TranslatePipe }        from '@ngx-translate/core';
import { HttpErrorResponse }    from '@angular/common/http';
import { Auth }                 from '@/app/services/auth';
import { Realtime }             from '@/app/services/realtime';
import { RoomApi, RoomDetails } from '@/app/services/room-api';
import { Component, OnDestroy, OnInit, computed, inject, input, signal } from '@angular/core';

@Component({
  selector: 'app-room',
  imports: [TranslatePipe],
  templateUrl: './room.html',
})
export class Room implements OnInit, OnDestroy {
  private unsubscribe?: () => void;
  private readonly unsubscribers: (() => void)[] = [];
  private readonly auth     = inject(Auth);
  private readonly router   = inject(Router);
  private readonly roomApi  = inject(RoomApi);
  private readonly realtime = inject(Realtime);

  readonly code = input.required<string>();
  
  protected readonly copied           = signal(false);
  protected readonly confirmingDelete = signal(false);
  protected readonly errorCode        = signal<string | null>(null);
  protected readonly room             = signal<RoomDetails | null>(null);
  protected readonly inviteLink       = computed(() => `${location.origin}/join/${this.code()}`);
  protected readonly isHost           = computed(() => this.room()?.hostId === this.auth.user()?.id);
  
  protected async copyLink() {
    await navigator.clipboard.writeText(this.inviteLink());
    this.copied.set(true);
    setTimeout(() => this.copied.set(false), 2000);
  }

  protected leave() {
    this.roomApi.leave(this.code()).subscribe({
      next: () => this.router.navigateByUrl('/'),
      error: (err: HttpErrorResponse) => this.errorCode.set(err.error?.code ?? 'INTERNAL_ERROR'),
    });
  }
  
  protected remove() {
    this.roomApi.remove(this.code()).subscribe({
      next: () => this.router.navigateByUrl('/'),
      error: (err: HttpErrorResponse) => this.errorCode.set(err.error?.code ?? 'INTERNAL_ERROR'),
    });
  }

  ngOnInit() {
    this.realtime.connect();
    this.unsubscribers.push(
      this.realtime.on<RoomDetails>('room:updated', (room) => this.room.set(room)),
      this.realtime.on('room:deleted', () => this.router.navigateByUrl('/')),
    );
    this.realtime.emit('room:enter', this.code());
    this.roomApi.get(this.code()).subscribe({
      next: (room) => this.room.set(room),
      error: (err: HttpErrorResponse) => this.errorCode.set(err.error?.code ?? 'INTERNAL_ERROR'),
    });
  }

  ngOnDestroy() {
    this.realtime.emit('room:leave', this.code());
    this.unsubscribers.forEach((off) => off());
  }

}
