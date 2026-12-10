import { Component }      from '@angular/core';
import { TranslatePipe }  from '@ngx-translate/core';
import { NgbTooltip }     from '@ng-bootstrap/ng-bootstrap';

@Component({
  imports: [NgbTooltip, TranslatePipe],
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {

}
