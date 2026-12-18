import { Component }      from '@angular/core';
import { RouterLink }     from '@angular/router';
import { TranslatePipe }  from '@ngx-translate/core';

@Component({
  selector: 'app-rules',
  imports: [TranslatePipe, RouterLink],
  templateUrl: './rules.html',
})
export class Rules {
  protected readonly sections = [
    'whatIs', 'requirements', 'categories', 'letters', 'roundAndCycle',
    'howRoundWorks', 'correctness', 'checking', 'scoring', 'examples', 'tips',
  ];

}
