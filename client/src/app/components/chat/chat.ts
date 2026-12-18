import { DatePipe }                     from '@angular/common';
import { TranslatePipe }                from '@ngx-translate/core';
import { HttpErrorResponse }            from '@angular/common/http';
import { CdkDrag, CdkDragHandle }       from '@angular/cdk/drag-drop';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  afterRenderEffect, Component, DestroyRef, ElementRef, inject, input, OnInit, signal, viewChild,
} from '@angular/core';
import { Realtime }                     from '@/app/services/realtime';
import { ChatApi, ChatMessage }         from '@/app/services/chat-api';

@Component({
  selector: 'app-chat',
  imports: [TranslatePipe, DatePipe, ReactiveFormsModule, CdkDrag, CdkDragHandle],
  templateUrl: './chat.html',
})
export class Chat implements OnInit {
  private readonly chatApi    = inject(ChatApi);
  private readonly realtime   = inject(Realtime);
  private readonly destroyRef = inject(DestroyRef);
  private readonly scroller   = viewChild<ElementRef<HTMLElement>>('scroller');

  readonly code = input.required<string>();
  readonly myId = input<string | null>(null);

  protected readonly unread     = signal(0);
  protected readonly open       = signal(false);
  protected readonly messages   = signal<ChatMessage[]>([]);
  protected readonly errorCode  = signal<string | null>(null);
  protected readonly isMobile   = window.matchMedia('(max-width: 767.98px)').matches;
  protected readonly text      = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.maxLength(300)],
  });

  constructor() {
    afterRenderEffect(() => {
      this.messages();
      this.open();
      const el = this.scroller()?.nativeElement;
      if (el) el.scrollTop = el.scrollHeight;
    });
  }

  ngOnInit() {
    this.load();
    const offs = [
      this.realtime.on<ChatMessage>('chat:message', (m) => {
        this.messages.update((list) => [...list, m]);
        if (!this.open() && m.userId !== this.myId()) this.unread.update((n) => n + 1);
      }),
      this.realtime.on('connect', () => this.load()),
    ];
    this.destroyRef.onDestroy(() => offs.forEach((off) => off()));
  }

  protected toggle() {
    this.open.update((v) => !v);
    if (this.open()) this.unread.set(0);
  }

  protected send() {
    const text = this.text.value.trim();
    if (!text) return;
    this.errorCode.set(null);
    this.chatApi.send(this.code(), text).subscribe({
      next: () => this.text.reset(),
      error: (err: HttpErrorResponse) => this.errorCode.set(err.error?.code ?? 'INTERNAL_ERROR'),
    });
  }

  private load() {
    this.chatApi.list(this.code()).subscribe((messages) => this.messages.set(messages));
  }

}
