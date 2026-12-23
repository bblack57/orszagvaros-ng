//  client/src/app/pages/username/username.ts
import { Component, inject, signal }  from '@angular/core';
import { Router }                     from '@angular/router';
import { TranslatePipe }              from '@ngx-translate/core';
import { HttpErrorResponse }          from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Auth }                       from '@/app/services/auth';
import { Invite }                     from '@/app/services/invite';


@Component({
  selector: 'app-username',
  imports: [ReactiveFormsModule, TranslatePipe],
  templateUrl: './username.html',
})

export class Username {
  private readonly auth   = inject(Auth);
  private readonly router = inject(Router);
  private readonly invite = inject(Invite);
  private readonly fb     = inject(FormBuilder);

  protected readonly loading    = signal(false);
  protected readonly errorCode  = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    username: ['', [Validators.required, Validators.pattern(/^[\p{L}\p{N}_.-]{3,32}$/u)]],
  });

  protected save() {
    const username = this.form.controls.username;
    if (username.invalid) {
      username.markAsTouched();
      return;
    }
    this.start();
    this.auth.updateUsername(username.value).subscribe({
      next: (user) => this.router.navigateByUrl(user.username ? this.invite.nextUrl() : '/username'),
      error: (err: HttpErrorResponse) => this.fail(err),
    });
  }

  private start() {
    this.loading.set(true);
    this.errorCode.set(null);
  }

  private fail(err: HttpErrorResponse) {
    this.errorCode.set(err.error?.code ?? 'INTERNAL_ERROR');
    this.loading.set(false);
  }




}
