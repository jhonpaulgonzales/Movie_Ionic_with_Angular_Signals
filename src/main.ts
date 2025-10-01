import { bootstrapApplication } from '@angular/platform-browser';
import { importProvidersFrom } from '@angular/core';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { provideIonicAngular } from '@ionic/angular/standalone';

import { AppComponent } from './app/app';
import { APP_ROUTER_PROVIDERS } from './app/app.routes';

bootstrapApplication(AppComponent, {
  providers: [
    APP_ROUTER_PROVIDERS,
    provideIonicAngular(),
    importProvidersFrom(HttpClientModule, FormsModule)
  ]
}).catch(err => console.error(err));
