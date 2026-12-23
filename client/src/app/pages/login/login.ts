import { Router }             from '@angular/router';
import { TranslatePipe }      from '@ngx-translate/core';
import { HttpErrorResponse }  from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Auth }               from '@/app/services/auth';
import { Invite }             from '@/app/services/invite';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, TranslatePipe],
  templateUrl: './login.html',
})

export class Login {
  private readonly auth   = inject(Auth);
  private readonly router = inject(Router);
  private readonly invite = inject(Invite);
  private readonly fb     = inject(FormBuilder);

  protected readonly loading    = signal(false);
  protected readonly step       = signal<'email' | 'code'>('email');
  protected readonly errorCode  = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    code: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]],
  });

  protected requestCode() {
    const email = this.form.controls.email;
    if (email.invalid) {
      email.markAsTouched();
      return;
    }
    this.start();
    this.auth.requestOtp(email.value).subscribe({
      next: () => {
        this.step.set('code');
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => this.fail(err),
    });
  }

  protected verify() {
    const { email, code } = this.form.controls;
    if (code.invalid) {
      code.markAsTouched();
      return;
    }
    this.start();
    this.auth.verifyOtp(email.value, code.value).subscribe({
      next: (user) => this.router.navigateByUrl(user.username ? this.invite.nextUrl() : '/username'),
      error: (err: HttpErrorResponse) => this.fail(err),
    });
  }

  protected changeEmail() {
    this.step.set('email');
    this.form.controls.code.reset();
    this.errorCode.set(null);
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
