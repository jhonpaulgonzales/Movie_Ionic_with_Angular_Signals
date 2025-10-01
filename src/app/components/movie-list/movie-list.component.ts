import { Component, OnDestroy, OnInit, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { IonContent } from '@ionic/angular/standalone';  
import { MovieService } from '../../services/movie.service';
import { Movie } from '../../models/movie.model';

@Component({
  selector: 'app-movie-list',
  standalone: true,
  imports: [CommonModule, RouterModule, IonContent],     
  templateUrl: './movie-list.component.html',
  styleUrls: ['./movie-list.component.css']
})
export class MovieListComponent implements OnInit, OnDestroy {
  movies = signal<Movie[]>([]);
  query = signal('');
  isSearching = signal(false);
  currentPage = signal(1);
  readonly totalPages = 500;

  private searchHandler = (e: any) => {
    this.query.set(e.detail ?? '');
    this.search(1);
  };

  constructor(private movieService: MovieService) {}

  ngOnInit() {
    this.loadTrending(1);
    window.addEventListener('searchMovies', this.searchHandler as any);
  }

  ngOnDestroy() {
    window.removeEventListener('searchMovies', this.searchHandler as any);
  }

  private mergeCustomWithApi(apiMovies: Movie[], page: number, query?: string): Movie[] {
    if (page !== 1) return apiMovies;
    let custom = this.movieService.getCustomMovies();
    if (query && query.trim()) {
      const q = query.toLowerCase();
      custom = custom.filter(m => m.title.toLowerCase().includes(q));
    }

    const pageSizeFromApi = apiMovies.length;
    if (pageSizeFromApi === 0) return custom;

    const takeCustom = Math.min(custom.length, pageSizeFromApi);
    const remainingFromApi = Math.max(0, pageSizeFromApi - takeCustom);

    return [...custom.slice(0, takeCustom), ...apiMovies.slice(0, remainingFromApi)];
  }

  loadTrending(page: number) {
    this.isSearching.set(false);
    this.movieService.getMovies(page).subscribe(apiData => {
      this.movies.set(this.mergeCustomWithApi(apiData, page));
      this.currentPage.set(page);
    });
  }

  search(page: number) {
    const q = this.query().trim();
    if (q === '') {
      this.clearSearch();
      return;
    }

    this.isSearching.set(true);
    this.movieService.searchMovies(q, page).subscribe(apiData => {
      this.movies.set(this.mergeCustomWithApi(apiData, page, q));
      this.currentPage.set(page);
    });
  }

  clearSearch() {
    this.query.set('');
    this.isSearching.set(false);
    this.loadTrending(1);
  }

  changePage(page: number) {
    if (page < 1 || page > this.totalPages) return;
    if (this.isSearching()) this.search(page); else this.loadTrending(page);
  }

  visiblePages = computed(() => {
    const pages: number[] = [];
    const cp = this.currentPage();
    const start = Math.max(1, cp - 2);
    const end = Math.min(this.totalPages, cp + 2);
    for (let p = start; p <= end; p++) pages.push(p);
    return pages;
  });
}
