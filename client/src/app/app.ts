//  client/src/app/app.ts
import { Component, inject }  from '@angular/core';
import { RouterOutlet }       from '@angular/router';
import { Auth }               from '@/app/services/auth';
import { Header }             from '@/app/components/header/header';
import { Footer }             from '@/app/components/footer/footer';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header, Footer],
  templateUrl: './app.html',
})

export class App {
  constructor() {
    inject(Auth).loadMe();
  }

}
