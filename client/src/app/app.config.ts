import { provideTranslateService }                                from '@ngx-translate/core';
import { provideHttpClient }                                      from '@angular/common/http';
import { provideTranslateHttpLoader }                             from '@ngx-translate/http-loader';
import { provideRouter, withComponentInputBinding, withInMemoryScrolling } from '@angular/router';
import { ApplicationConfig, inject, provideAppInitializer, provideBrowserGlobalErrorListeners } from '@angular/core';
import { routes }                                                 from '@/app/app.routes';
import { Auth }                                                   from '@/app/services/auth';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding(), withInMemoryScrolling(
      { anchorScrolling: 'enabled', scrollPositionRestoration: 'top' }
    )),
    provideHttpClient(),
    provideTranslateService({
      loader: provideTranslateHttpLoader({ prefix: '/i18n/', suffix: '.json' }),
      lang: 'hu',
      fallbackLang: 'hu',
    }),
    provideAppInitializer(() => inject(Auth).loadMe()),
  ],

};
