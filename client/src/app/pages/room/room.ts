//  client/src/app/pages/room/room.ts
import { Router }                 from '@angular/router';
import { TranslatePipe }          from '@ngx-translate/core';
import { HttpErrorResponse }      from '@angular/common/http';
import { 
  Component, computed, effect, inject, input, OnDestroy, OnInit, signal,TemplateRef, viewChild 
} from '@angular/core';
import { Auth }                   from '@/app/services/auth';
import { Realtime }               from '@/app/services/realtime';
import { RoomApi, RoomDetails }   from '@/app/services/room-api';
import { NgbModal, NgbModalRef }  from '@ng-bootstrap/ng-bootstrap';
import { Chat }                   from '@/app/components/chat/chat';
import { LetterCard }             from '@/app/components/letter-card/letter-card';
import { AnswerSheet }            from '@/app/components/answer-sheet/answer-sheet';
import { HistoryItem, Round, RoundApi, RoundResult } from '@/app/services/round-api';
import { RoundResults, Verdict }  from '@/app/components/round-results/round-results';
import { AnswerHistory }          from '@/app/components/answer-history/answer-history';


@Component({
  selector: 'app-room',
  imports: [TranslatePipe, LetterCard, AnswerSheet, RoundResults, AnswerHistory, Chat],                        
  templateUrl: './room.html',
})
export class Room implements OnInit, OnDestroy {
  private readonly unsubscribers: (() => void)[] = [];
  private readonly auth           = inject(Auth);
  private readonly router         = inject(Router);
  private readonly roomApi        = inject(RoomApi);
  private readonly realtime       = inject(Realtime);
  private readonly roundApi       = inject(RoundApi);
  private readonly modal          = inject(NgbModal);
  private readonly answerSheet    = viewChild(AnswerSheet);
  private readonly spinTemplate   = viewChild<TemplateRef<unknown>>('spinModal');
  private readonly scoreTemplate  = viewChild<TemplateRef<unknown>>('scoreModal');
  private scoreModalRef: NgbModalRef | null = null;
  private spinModalRef: NgbModalRef | null = null;

  readonly code = input.required<string>();
  
  protected readonly copied           = signal(false);
  protected readonly confirmingDelete = signal(false);
  protected readonly confirmingAbort  = signal(false);
  protected readonly results          = signal<RoundResult[]>([]);    
  protected readonly history          = signal<HistoryItem[]>([]);                    
  protected readonly round            = signal<Round | null>(null);
  protected readonly errorCode        = signal<string | null>(null);
  protected readonly actionError      = signal<string | null>(null);
  protected readonly room             = signal<RoomDetails | null>(null);
  protected readonly submittedIds     = signal<string[]>([]);
  protected readonly myId             = computed(() => this.auth.user()?.id);
  protected readonly inviteLink       = computed(() => `${location.origin}/join/${this.code()}`);
  protected readonly isHost           = computed(() => this.room()?.hostId === this.auth.user()?.id);
  protected readonly hasSubmitted     = computed(() => this.submittedIds().includes(this.myId() ?? ''));
  protected readonly spinnerName      = computed(() => {
    const spinnerId = this.round()?.spinnerId;
    return this.room()?.members.find((m) => m.id === spinnerId)?.username ?? '';
  });

  constructor() {
    effect(() => {
      const spinning = this.round()?.status === 'spinning';
      const template = this.spinTemplate();

      if (spinning && template && !this.spinModalRef) {
        this.spinModalRef = this.modal.open(template, {
          centered: true,
          windowClass: 'glass-modal spin-modal',
          backdrop: 'static',
          keyboard: false,
        });
      } else if (!spinning && this.spinModalRef) {
        this.spinModalRef.close();
        this.spinModalRef = null;
      }
    });

    effect(() => {
      const open     = this.canScore();
      const template = this.scoreTemplate();

      if (open && template && !this.scoreModalRef) {
        this.scoreModalRef = this.modal.open(template, {
          size: 'xl',
          windowClass: 'glass-modal',
          scrollable: true,
          backdrop: 'static',
          keyboard: false,
        });
      } else if (!open && this.scoreModalRef) {
        this.scoreModalRef.close();
        this.scoreModalRef = null;
      }
    });

    effect(() => {
      const round = this.round();
      if (round?.status === 'finished') this.loadResults();
      else this.results.set([]);
      this.loadHistory();
    });
  }

  protected readonly nextSpinnerId = computed(() => {
    const room = this.room();
    if (!room?.onlineIds) return null;

    const ids   = room.members.map((m) => m.id);
    const last  = this.round();
    const start = last ? ids.indexOf(last.spinnerId) + 1 : 0;

    for (let i = 0; i < ids.length; i++) {
      const id = ids[(start + i) % ids.length];
      if (room.onlineIds.includes(id)) return id;
    }
    return null;
  });

  protected readonly isMyTurn = computed(() => this.nextSpinnerId() === this.auth.user()?.id);

  protected readonly nextSpinnerName = computed(() =>
    this.room()?.members.find((m) => m.id === this.nextSpinnerId())?.username ?? null);

  protected readonly scoringOpen = computed(() =>
    this.round()?.status === 'finished' && !this.round()?.scoredAt);

  protected readonly canSpin = computed(() => {
    const status = this.round()?.status;
    return this.isMyTurn() && !this.scoringOpen() && status !== 'spinning' && status !== 'playing';
  });

  protected readonly canScore = computed(() =>
    this.isHost() && this.round()?.status === 'finished' && !this.round()?.scoredAt);
  
  private loadResults() {
    this.roundApi.results(this.code()).subscribe((results) => this.results.set(results));
  }

  private loadHistory() {
    this.roundApi.history(this.code()).subscribe((history) => this.history.set(history));
  }
  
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

  protected spin() {
    this.actionError.set(null);
    this.roundApi.spin(this.code()).subscribe({
      error: (err: HttpErrorResponse) => this.actionError.set(err.error?.code ?? 'INTERNAL_ERROR'),
    });
  }

  protected stop() {
    this.actionError.set(null);
    this.roundApi.stop(this.code()).subscribe({
      error: (err: HttpErrorResponse) => this.actionError.set(err.error?.code ?? 'INTERNAL_ERROR'),
    });
  }

  protected submit(answers: Record<string, string>) {
    this.actionError.set(null);
    this.roundApi.submit(this.code(), answers).subscribe({
      next: ({ submittedIds }) => this.submittedIds.set(submittedIds),
      error: (err: HttpErrorResponse) => this.actionError.set(err.error?.code ?? 'INTERNAL_ERROR'),
    });
  }

  protected finish() {
    this.actionError.set(null);
    this.roundApi.finish(this.code()).subscribe({
      error: (err: HttpErrorResponse) => this.actionError.set(err.error?.code ?? 'INTERNAL_ERROR'),
    });
  }

  protected abort() {
    this.confirmingAbort.set(false);
    this.actionError.set(null);
    this.roundApi.abort(this.code()).subscribe({
      error: (err: HttpErrorResponse) => this.actionError.set(err.error?.code ?? 'INTERNAL_ERROR'),
    });
  }

  protected setVerdict(v: Verdict) {
    this.actionError.set(null);
    this.roundApi.setVerdict(this.code(), v.userId, v.category, v.valid).subscribe({
      error: (err: HttpErrorResponse) => this.actionError.set(err.error?.code ?? 'INTERNAL_ERROR'),
    });
  }

  protected closeScoring() {
    this.actionError.set(null);
    this.roundApi.closeScoring(this.code()).subscribe({
      error: (err: HttpErrorResponse) => this.actionError.set(err.error?.code ?? 'INTERNAL_ERROR'),
    });
  }

  ngOnInit() {
    this.realtime.connect();
    this.unsubscribers.push(
      this.realtime.on<RoomDetails>('room:updated', (room) => this.room.set(room)),
      this.realtime.on('room:deleted', () => this.router.navigateByUrl('/')),
      this.realtime.on<Round>('round:spinning', (round) => this.round.set(round)),
      this.realtime.on<Round>('round:started', (round) => {
        this.submittedIds.set([]);
        this.round.set(round);
      }),
      this.realtime.on('connect', () => {
        this.realtime.emit('room:enter', this.code());
        this.roundApi.current(this.code()).subscribe((round) => this.round.set(round));
      }),
      
      this.realtime.on<{ submittedIds: string[] }>('round:progress', ({ submittedIds }) => {
        this.submittedIds.set(submittedIds);
        if (this.round()?.status === 'finished') {
          this.loadResults();
          this.loadHistory();
        }
      }),
      this.realtime.on<Round>('round:finished', (round) => {
        if (!this.hasSubmitted()) {
          const values = this.answerSheet()?.values();
          if (values) this.submit(values);
        }
        this.round.set(round);
      }),
      this.realtime.on('round:aborted', () => {
        this.submittedIds.set([]);
        this.roundApi.current(this.code()).subscribe((round) => this.round.set(round));
      }),
      this.realtime.on('round:rescored', () => {
        this.loadResults();
        this.loadHistory();
      }),
      this.realtime.on<Round>('round:scored', (round) => this.round.set(round)),
    );
    this.realtime.emit('room:enter', this.code());
    this.roomApi.get(this.code()).subscribe({
      next: (room) => this.room.set(room),
      error: (err: HttpErrorResponse) => this.errorCode.set(err.error?.code ?? 'INTERNAL_ERROR'),
    });
    this.roundApi.current(this.code()).subscribe((round) => this.round.set(round));
  }

  ngOnDestroy() {
    this.spinModalRef?.close();
    this.scoreModalRef?.close();
    this.realtime.emit('room:leave', this.code());
    this.unsubscribers.forEach((off) => off());
  }

}
