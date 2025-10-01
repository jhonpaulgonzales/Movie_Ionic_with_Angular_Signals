import { provideRouter, Routes } from '@angular/router';
import { MovieListComponent } from './components/movie-list/movie-list.component';
import { MovieDetailComponent } from './components/movie-detail/movie-detail.component';
import { WatchlistComponent } from './components/watchlist/watchlist.component';
import { MovieCrudComponent } from './components/movie-crud/movie-crud.component';
import { ManageMoviesComponent } from './components/manage-movies/manage-movies.component';

export const routes: Routes = [
  { path: '', component: MovieListComponent },
  { path: 'movie/:id', component: MovieDetailComponent },
  { path: 'watchlist', component: WatchlistComponent },
  { path: 'add-movie', component: MovieCrudComponent },
  { path: 'manage-movies', component: ManageMoviesComponent },
  { path: '**', redirectTo: '' }
];

export const APP_ROUTER_PROVIDERS = [provideRouter(routes)];
