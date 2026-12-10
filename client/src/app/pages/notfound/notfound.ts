
import { Component }      from '@angular/core';
import { RouterLink }     from '@angular/router';
import { TranslatePipe }  from '@ngx-translate/core';

@Component({
  selector: 'app-notfound',
  imports: [TranslatePipe, RouterLink],
  templateUrl: './notfound.html',
})
export class Notfound {}
