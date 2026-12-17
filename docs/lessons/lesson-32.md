# Lecke 32 – Pörgés modalban

## Miért kell ez?
A betűkártya sok helyet foglal a lobbyban, pedig csak a pörgés pillanatában izgalmas. Modalban a pörgés a figyelem középpontjába kerül – mindenkinél megnyílik, a „Stop” csak a pörgetőnél.

**A modalt nem a gomb nyitja, hanem a szerver üzenete:** `round:spinning` → nyit, `round:started` → zár. Így mindenkinél egyszerre, és újrakapcsolódáskor sem csúszik el.

## Új fogalmak
- **`NgbModal`** (ng-bootstrap): `open(…)` → `NgbModalRef` („fogantyú”), ezzel zárjuk be.
- **`<ng-template #név>`**: a sablon magától nem megjelenő darabja; a modal jeleníti meg. Eléri a lobby összes signalját és metódusát.
- **`viewChild('név')`**: a `.ts` ezzel fogja meg a sablon elemét (signal → az `effect` újrafut, ha elkészül).

## `client/src/app/pages/room/room.ts`
```ts
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
// @angular/core: + TemplateRef, effect, viewChild

private readonly modal        = inject(NgbModal);
private readonly spinTemplate = viewChild<TemplateRef<unknown>>('spinModal');
private spinModalRef: NgbModalRef | null = null;      // sima mező: a sablon nem használja

protected readonly spinnerName = computed(() => {
  const spinnerId = this.round()?.spinnerId;
  return this.room()?.members.find((m) => m.id === spinnerId)?.username ?? '';
});

constructor() {
  effect(() => {
    const spinning = this.round()?.status === 'spinning';
    const template = this.spinTemplate();
    if (spinning && template && !this.spinModalRef) {             // egy körben egyszer nyit
      this.spinModalRef = this.modal.open(template, {
        centered: true, fullscreen: 'sm', backdrop: 'static', keyboard: false,  // csak a Stop zárhatja
      });
    } else if (!spinning && this.spinModalRef) {
      this.spinModalRef.close();
      this.spinModalRef = null;
    }
  });
}

ngOnDestroy() {
  this.spinModalRef?.close();      // oldalelhagyáskor ne maradjon nyitva
  ...
}
```

## `client/src/app/pages/room/room.html`
```html
<!-- a lábléc: csak a Pörgetés gomb (a Stop a modalba költözött) -->
<!-- a törzs szövege pörgéskor: {{ 'round.spinningBy' | translate: { name: spinnerName() } }} -->

<ng-template #spinModal>
  <div class="modal-header">
    <h2 class="modal-title h5">{{ 'round.spinningBy' | translate: { name: spinnerName() } }}</h2>
  </div>
  <div class="modal-body">
    <app-letter-card [status]="round()?.status ?? null" [letter]="round()?.letter ?? null" />
  </div>
  @if (round()?.spinnerId === myId()) {
    <div class="modal-footer">
      <button type="button" class="btn btn-danger w-100" (click)="stop()">{{ 'round.stop' | translate }}</button>
    </div>
  }
</ng-template>
```
`hu.json`: `round.spinningBy`: `"{{name}} pörget…"`.

## Próba
Béla + Yoda: Pörgetés → mindkettőnél megnyílik, pörög a betű, Stop csak Bélánál → Stop → mindkettőnél bezárul ✓
