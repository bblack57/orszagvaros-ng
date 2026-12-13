import { ApplicationConfig, provideBrowserGlobalErrorListeners }  from '@angular/core';
import { provideRouter, withComponentInputBinding }               from '@angular/router';
import { provideTranslateService }                                from '@ngx-translate/core';
import { provideHttpClient }                                      from '@angular/common/http';
import { provideTranslateHttpLoader }                             from '@ngx-translate/http-loader';
import { routes }                                                 from '@/app/app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(),
    provideTranslateService({
      loader: provideTranslateHttpLoader({ prefix: '/i18n/', suffix: '.json' }),
      lang: 'hu',
      fallbackLang: 'hu',
    }),
  ],

};
