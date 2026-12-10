//  client/src/app/pages/home/home.ts
import { Component }      from '@angular/core';
import { TranslatePipe }  from '@ngx-translate/core';

@Component({
  selector: 'app-home',
  imports: [TranslatePipe],
  templateUrl: './home.html',
})
export class Home {}
