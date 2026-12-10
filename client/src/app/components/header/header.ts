//  client/src/app/components/header/header.ts
import { Component }      from '@angular/core';
import { RouterLink }     from '@angular/router';
import { TranslatePipe }  from '@ngx-translate/core';

@Component({
  selector: 'app-header',
  imports: [RouterLink, TranslatePipe],
  templateUrl: './header.html',
})
export class Header {}
