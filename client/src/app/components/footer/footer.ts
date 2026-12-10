//  client/src/app/components/footer/footer.ts
import { Component }      from '@angular/core';
import { TranslatePipe }  from '@ngx-translate/core';

@Component({
  selector: 'app-footer',
  imports: [TranslatePipe],
  templateUrl: './footer.html',
})
export class Footer {
  protected readonly year = new Date().getFullYear();
}
