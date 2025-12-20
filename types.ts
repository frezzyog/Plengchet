
export type Genre = 'Synthwave' | 'Lo-Fi' | 'Cinematic' | 'Pop' | 'Rock' | 'Hip-Hop' | 'R&B';

export type AppView = 'home' | 'liked' | 'discover' | 'library' | 'recordings' | 'playlist_detail';

export interface Song {
  id: string;
  title: string;
  artist: string;
  coverUrl: string;
  duration: number;
  genre: Genre;
  lyrics: string[];
  ytId: string; // YouTube Video ID for the main song
  ytInstrumentalId: string; // YouTube Video ID for the instrumental version
  audioUrl?: string; // Direct audio URL for HTML5 playback
  bpm?: number;
  key?: string;
}

export interface Recording {
  id: string;
  songTitle: string;
  artist: string;
  date: string;
  duration: number;
  score: number;
}

export interface Playlist {
  id: string;
  name: string;
  description: string;
  coverUrl: string;
  songIds: string[];
}

export interface WrappedData {
  period: 'Monthly' | 'Yearly';
  topSong: Song;
  topArtist: {
    name: string;
    avatarUrl: string;
    minutesListened: number;
  };
  dominantGenre: Genre;
  totalMinutes: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  recommendations?: Song[];
}

export interface UserVocalAnalysis {
  pitchAccuracy: number;
  tempoStability: number;
  expressionLevel: number;
  vocalRange: string;
  coachFeedback: string;
}

export interface KaraokeState {
  isActive: boolean;
  isSocial: boolean;
  roomCode?: string;
  isPartnerConnected: boolean;
  currentSong: Song | null;
  recording: boolean;
  score: number;
  vocalEnhancement: boolean;
  harmonyLevel: number;
  pitchOffset: number;
  tempoMultiplier: number;
}
