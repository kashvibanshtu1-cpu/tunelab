export interface Song {
  id: string;
  title: string;
  prompt: string;
  lyrics: string | null;
  genre: string | null;
  mood: string | null;
  language: string | null;
  duration: number | null;
  tempo: string | null;
  instruments: string | null;
  vocal_type: string | null;
  audio_url: string | null;
  vocals_url: string | null;
  mixed_url: string | null;
  cover_url: string | null;
  artwork_status: string | null;
  status: string;
  created_at: string;
}

export interface LyricsSection {
  label: string;
  lines: string[];
}

export interface LyricsOut {
  song_id: string;
  title: string;
  sections: LyricsSection[];
  raw: string;
}

export interface MusicOut {
  song_id: string;
  status: string;
  audio_url: string | null;
  replicate_prediction_id: string | null;
}

export interface VocalsOut {
  song_id: string;
  status: string;
  vocals_url: string | null;
}

export interface MixOut {
  song_id: string;
  status: string;
  mixed_url: string | null;
}

export interface ArtworkOut {
  song_id: string;
  artwork_status: string;
  cover_url: string | null;
}

export interface FavoriteToggleOut {
  song_id: string;
  favorited: boolean;
}

export interface DashboardStats {
  total_songs: number;
  complete_songs: number;
  total_favorites: number;
  top_genre: string | null;
  songs_this_week: number;
}

export interface SongFormValues {
  prompt: string;
  genre: string;
  mood: string;
  language: string;
  duration: string;
  tempo: string;
  instruments: string;
  vocal_type: string;
}
