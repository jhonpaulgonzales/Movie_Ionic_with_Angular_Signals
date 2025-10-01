import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent } from '@ionic/angular/standalone'; 
import { MovieService } from '../../services/movie.service';
import { Movie } from '../../models/movie.model';

@Component({
  selector: 'app-movie-crud',
  standalone: true,
  imports: [CommonModule, FormsModule, IonContent],      
  templateUrl: './movie-crud.component.html',
  styleUrls: ['./movie-crud.component.css']
})
export class MovieCrudComponent {
  newMovie = signal<Movie>({
    title: '',
    description: '',
    genre: '',
    year: new Date().getFullYear(),
    posterUrl: '',
    isCustom: true
  });

  constructor(private movieService: MovieService) {}

  updateNew<K extends keyof Movie>(key: K, value: Movie[K]) {
    this.newMovie.update(m => ({ ...m, [key]: value } as Movie));
  }

  addMovie() {
    const m = this.newMovie();
    if (!m.title.trim()) return;
    this.movieService.addCustomMovie(m);
    alert('Movie added ✅');
    this.resetForm();
  }

  onFileChange(event: any) {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      this.updateNew('posterUrl', reader.result as string);
    };
    reader.readAsDataURL(file);
  }

  resetForm() {
    this.newMovie.set({
      title: '',
      description: '',
      genre: '',
      year: new Date().getFullYear(),
      posterUrl: '',
      isCustom: true
    });
  }
}
