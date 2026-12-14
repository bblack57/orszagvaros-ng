//  client/src/app/app.routes.ts
import { Routes }   from '@angular/router';
import { Home }     from '@/app/pages/home/home';
import { Room }     from '@/app/pages/room/room';
import { Join }     from '@/app/pages/join/join';
import { Login }    from '@/app/pages/login/login';
import { Rules }    from '@/app/pages/rules/rules';
import { Notfound } from '@/app/pages/notfound/notfound';
import { Username } from '@/app/pages/username/username';

export const routes: Routes = [
  { path: '',           component: Home },
  { path: 'rules',      component: Rules },
  { path: 'login',      component: Login },
  { path: 'username',   component: Username },
  { path: 'room/:code', component: Room },
  { path: 'join/:code', component: Join },
  { path: '**',         component: Notfound },
];
