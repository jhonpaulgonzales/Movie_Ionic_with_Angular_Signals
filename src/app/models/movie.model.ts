export interface Movie {
  id?: number;
  title: string;
  description: string;
  genre: string;
  year: number;
  rating?: number;
  posterUrl?: string;
  isCustom?: boolean;
}
