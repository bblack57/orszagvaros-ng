//  client/src/app/app.routes.ts
import { Routes }   from '@angular/router';
import { Home }     from '@/app/pages/home/home';
import { Notfound } from '@/app/pages/notfound/notfound';

export const routes: Routes = [
  { path: '', component: Home },
  { path: '**', component: Notfound },
];
