import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent } from '@ionic/angular/standalone';  
import { MovieService } from '../../services/movie.service';
import { Movie } from '../../models/movie.model';

@Component({
  selector: 'app-manage-movies',
  standalone: true,
  imports: [CommonModule, FormsModule, IonContent],      
  templateUrl: './manage-movies.component.html',
  styleUrls: ['./manage-movies.component.css']
})
export class ManageMoviesComponent implements OnInit {
  customMovies = signal<Movie[]>([]);
  newMovie = signal<Movie>(this.createEmptyMovie());
  editingMovie = signal<Movie | undefined>(undefined);
  showAddForm = signal(false);

  constructor(private movieService: MovieService) {}

  ngOnInit() { this.loadMovies(); }

  loadMovies() { this.customMovies.set(this.movieService.getCustomMovies()); }

  createEmptyMovie(): Movie {
    return { title: '', description: '', genre: '', year: new Date().getFullYear(), isCustom: true };
  }

  toggleAddForm() {
    const next = !this.showAddForm();
    this.showAddForm.set(next);
    if (next) this.newMovie.set(this.createEmptyMovie());
  }

  onFileChange(event: Event, target: 'new' | 'edit') {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;

    const file = input.files[0];
    const reader = new FileReader();
    reader.onload = () => {
      if (target === 'new') {
        this.newMovie.update(m => ({ ...m, posterUrl: reader.result as string }));
      } else if (this.editingMovie()) {
        this.editingMovie.update(m => ({ ...(m as Movie), posterUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  }

  updateNew<K extends keyof Movie>(key: K, value: Movie[K]) {
    this.newMovie.update(m => ({ ...m, [key]: value } as Movie));
  }

  updateEdit<K extends keyof Movie>(key: K, value: Movie[K]) {
    this.editingMovie.update(m => (m ? ({ ...m, [key]: value } as Movie) : m));
  }

  addMovie() {
    const m = this.newMovie();
    if (!m.title || !m.description || !m.genre) {
      alert('Please fill out all required fields!');
      return;
    }
    m.id = Date.now() * -1; // optional negative id UX
    this.movieService.addCustomMovie(m);
    this.loadMovies();
    this.toggleAddForm();
  }

  editMovie(movie: Movie) { this.editingMovie.set({ ...movie }); }

  updateMovie() {
    const m = this.editingMovie();
    if (!m) return;
    this.movieService.updateCustomMovie(m);
    this.loadMovies();
    this.editingMovie.set(undefined);
  }

  cancelEdit() { this.editingMovie.set(undefined); }

  deleteMovie(id?: number) {
    if (!id) return;
    this.movieService.removeCustomMovie(id);
    this.loadMovies();
  }
}
