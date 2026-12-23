import { Router, RouterLink } from '@angular/router';
import { TranslatePipe }      from '@ngx-translate/core';
import { HttpErrorResponse }  from '@angular/common/http';
import { Component, OnInit, inject, input, signal } from '@angular/core';
import { Auth }               from '@/app/services/auth';
import { Invite }             from '@/app/services/invite';
import { RoomApi }            from '@/app/services/room-api';

@Component({
  selector: 'app-join',
  imports: [RouterLink, TranslatePipe],
  templateUrl: './join.html',
})

export class Join implements OnInit {
  private readonly auth     = inject(Auth);
  private readonly router   = inject(Router);
  private readonly invite   = inject(Invite);
  private readonly roomApi  = inject(RoomApi);

  readonly code = input.required<string>();

  protected readonly errorCode = signal<string | null>(null);

  ngOnInit() {
    if (!this.auth.isLoggedIn()) {
      this.invite.save(this.code());
      this.router.navigateByUrl('/login');
      return;
    }
    this.roomApi.join(this.code()).subscribe({
      next: (room) => this.router.navigate(['/room', room.code]),
      error: (err: HttpErrorResponse) => this.errorCode.set(err.error?.code ?? 'INTERNAL_ERROR'),
    });
  }

}
