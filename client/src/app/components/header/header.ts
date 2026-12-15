//  client/src/app/components/header/header.ts
import { Component, inject }            from '@angular/core';
import { RouterLink,RouterLinkActive }  from '@angular/router';
import { TranslatePipe }                from '@ngx-translate/core';
import { NgbDropdown, NgbDropdownItem, NgbDropdownMenu, NgbDropdownToggle } from '@ng-bootstrap/ng-bootstrap';
import { Auth }                         from '@/app/services/auth';

@Component({
  selector: 'app-header',
  imports: [
    RouterLink, RouterLinkActive, TranslatePipe,
    NgbDropdown, NgbDropdownItem, NgbDropdownMenu, NgbDropdownToggle
  ],
  templateUrl: './header.html',
})

export class Header {
  protected readonly auth = inject(Auth);
  

}
