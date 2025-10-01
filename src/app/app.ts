import { Component, effect, signal } from '@angular/core';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import {
  IonApp,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonButton,
  IonContent,
  IonRouterOutlet,
  IonSearchbar
} from '@ionic/angular/standalone';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    IonApp, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton,
    IonContent, IonRouterOutlet, IonSearchbar,
    RouterModule, FormsModule
  ],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class AppComponent {
  showSearch = signal(false);
  query = signal('');

  constructor() {
    effect(() => {
      if (this.showSearch()) {
        window.dispatchEvent(new CustomEvent('searchMovies', { detail: this.query() }));
      }
    });
  }

  toggleSearch() {
    const open = !this.showSearch();
    this.showSearch.set(open);
    if (!open) this.dispatchClear();
  }

  onQueryChange(value: string) {
    this.query.set(value ?? '');
  }

  dispatchSearch() {
    window.dispatchEvent(new CustomEvent('searchMovies', { detail: this.query() }));
  }

  dispatchClear() {
    this.query.set('');
    this.showSearch.set(false);
    window.dispatchEvent(new CustomEvent('searchMovies', { detail: '' }));
  }
}
