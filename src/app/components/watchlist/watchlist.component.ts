import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonContent } from '@ionic/angular/standalone';  
import { MovieService } from '../../services/movie.service';
import { Movie } from '../../models/movie.model';

@Component({
  selector: 'app-watchlist',
  standalone: true,
  imports: [CommonModule, IonContent],               
  templateUrl: './watchlist.component.html',
  styleUrls: ['./watchlist.component.css']
})
export class WatchlistComponent implements OnInit {
  watchlist = signal<Movie[]>([]);

  constructor(private movieService: MovieService) {}

  ngOnInit() {
    this.load();
  }

  load() {
    this.watchlist.set(this.movieService.getWatchlist());
  }

  remove(id?: number) {
    if (!id) return;
    this.movieService.removeFromWatchlist(id);
    this.load();
  }
}
