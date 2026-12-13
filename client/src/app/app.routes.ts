//  client/src/app/app.routes.ts
import { Routes }   from '@angular/router';
import { Home }     from '@/app/pages/home/home';
import { Rules }    from '@/app/pages/rules/rules';
import { Notfound } from '@/app/pages/notfound/notfound';
import { Login }    from '@/app/pages/login/login';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'rules', component: Rules },
  { path: 'login', component: Login },
  { path: '**', component: Notfound },
];
