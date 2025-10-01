import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, switchMap } from 'rxjs';
import { Movie } from '../models/movie.model';

@Injectable({ providedIn: 'root' })
export class MovieService {
  private apiKey = '274dea6839e29df65c40853672078eb0';
  private baseUrl = 'https://api.themoviedb.org/3';

  constructor(private http: HttpClient) {}

  getMovies(page: number = 1): Observable<Movie[]> {
    const apiPage1 = Math.floor((page - 1) * 24 / 20) + 1;
    const apiPage2 = apiPage1 + 1;

    return this.http
      .get<any>(`${this.baseUrl}/trending/movie/week?api_key=${this.apiKey}&page=${apiPage1}`)
      .pipe(
        switchMap(res1 =>
          this.http
            .get<any>(`${this.baseUrl}/trending/movie/week?api_key=${this.apiKey}&page=${apiPage2}`)
            .pipe(
              map(res2 => {
                const combined = [...res1.results, ...res2.results];
                const start = ((page - 1) * 24) % 20;
                return this.transformMovies(combined).slice(start, start + 24);
              })
            )
        )
      );
  }

  searchMovies(query: string, page: number = 1): Observable<Movie[]> {
    const apiPage1 = Math.floor((page - 1) * 24 / 20) + 1;
    const apiPage2 = apiPage1 + 1;

    return this.http
      .get<any>(`${this.baseUrl}/search/movie?api_key=${this.apiKey}&query=${encodeURIComponent(query)}&page=${apiPage1}`)
      .pipe(
        switchMap(res1 =>
          this.http
            .get<any>(`${this.baseUrl}/search/movie?api_key=${this.apiKey}&query=${encodeURIComponent(query)}&page=${apiPage2}`)
            .pipe(
              map(res2 => {
                const combined = [...res1.results, ...res2.results];
                const start = ((page - 1) * 24) % 20;
                return this.transformMovies(combined).slice(start, start + 24);
              })
            )
        )
      );
  }

  getMovie(id: number): Observable<Movie> {
    const custom = this.getCustomMovie(id);
    if (custom) {
      return new Observable<Movie>(observer => {
        observer.next(custom);
        observer.complete();
      });
    }

    return this.http
      .get<any>(`${this.baseUrl}/movie/${id}?api_key=${this.apiKey}`)
      .pipe(map(res => this.transformMovie(res)));
  }

  private transformMovies(apiMovies: any[]): Movie[] {
    return apiMovies.map(m => this.transformMovie(m));
  }

  private transformMovie(m: any): Movie {
    return {
      id: m.id,
      title: m.title,
      description: m.overview,
      genre: m.genre_ids?.length ? m.genre_ids[0].toString() : 'Unknown',
      year: m.release_date ? parseInt(m.release_date.split('-')[0]) : 0,
      rating: m.vote_average,
      posterUrl: m.poster_path
        ? `https://image.tmdb.org/t/p/w500${m.poster_path}`
        : 'https://via.placeholder.com/300x450?text=No+Image'
    };
  }

  // Watchlist (localStorage)
  getWatchlist(): Movie[] {
    return JSON.parse(localStorage.getItem('watchlist') || '[]');
  }

  addToWatchlist(movie: Movie) {
    const list = this.getWatchlist();
    if (!list.find(m => m.id === movie.id)) {
      list.push(movie);
      localStorage.setItem('watchlist', JSON.stringify(list));
    }
  }

  removeFromWatchlist(id: number) {
    let list = this.getWatchlist();
    list = list.filter(m => m.id !== id);
    localStorage.setItem('watchlist', JSON.stringify(list));
  }

  // Custom Movies (localStorage)
  getCustomMovies(): Movie[] {
    return JSON.parse(localStorage.getItem('customMovies') || '[]');
  }

  getCustomMovie(id: number): Movie | undefined {
    return this.getCustomMovies().find(m => m.id === id);
  }

  addCustomMovie(movie: Movie) {
    const movies = this.getCustomMovies();
    movie.id = Date.now();
    movies.push(movie);
    localStorage.setItem('customMovies', JSON.stringify(movies));
  }

  updateCustomMovie(movie: Movie) {
    let movies = this.getCustomMovies();
    movies = movies.map(m => (m.id === movie.id ? movie : m));
    localStorage.setItem('customMovies', JSON.stringify(movies));
  }

  removeCustomMovie(id: number) {
    let movies = this.getCustomMovies();
    movies = movies.filter(m => m.id !== id);
    localStorage.setItem('customMovies', JSON.stringify(movies));
  }
}
