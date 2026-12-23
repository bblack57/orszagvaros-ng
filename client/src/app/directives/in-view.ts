//  client/src/app/directives/in-view.ts
import { DestroyRef, Directive, ElementRef, inject, signal } from '@angular/core';

@Directive({
  selector: '[appInView]',
  host: { '[class.in-view]': 'inView()' },
})
export class InView {
  private readonly element    = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly inView = signal(false);

  constructor() {
    const observer = new IntersectionObserver(
      ([entry]) => this.inView.set(entry.isIntersecting),
      { rootMargin: '-50% 0px -50% 0px' },
    );

    observer.observe(this.element.nativeElement);
    this.destroyRef.onDestroy(() => observer.disconnect());
  }

}
