//  client/src/app/components/header/header.ts
import { Component, inject }  from '@angular/core';
import { RouterLink }         from '@angular/router';
import { TranslatePipe }      from '@ngx-translate/core';
import { Auth }               from '@/app/services/auth';

@Component({
  selector: 'app-header',
  imports: [RouterLink, TranslatePipe],
  templateUrl: './header.html',
})

export class Header {
  protected readonly auth = inject(Auth);
  

}
