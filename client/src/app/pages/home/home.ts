//  client/src/app/pages/home/home.ts
import { Component }      from '@angular/core';
import { RouterLink }     from '@angular/router';
import { TranslatePipe }  from '@ngx-translate/core';

@Component({
  selector: 'app-home',
  imports: [TranslatePipe, RouterLink],
  templateUrl: './home.html',
})

export class Home {}
