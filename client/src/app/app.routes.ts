//  client/src/app/app.routes.ts
import { Routes }   from '@angular/router';
import { Home }     from '@/app/pages/home/home';
import { Login }    from '@/app/pages/login/login';
import { Rules }    from '@/app/pages/rules/rules';
import { Notfound } from '@/app/pages/notfound/notfound';
import { Username } from '@/app/pages/username/username';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'rules', component: Rules },
  { path: 'login', component: Login },
  { path: 'username', component: Username },
  { path: '**', component: Notfound },
];
