import { Component, signal } from '@angular/core';
import { NgbTooltip } from '@ng-bootstrap/ng-bootstrap';

@Component({
  imports: [NgbTooltip],
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('client');
}
