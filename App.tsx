
import React, { useState, useEffect, useRef } from 'react';
import {
  Home, Search, Library, Mic2, Heart, Play, Pause,
  SkipBack, SkipForward, Volume2, Music, LogOut,
  Plus, Calendar, ListMusic, ArrowRight, ChevronLeft, Loader2, User, X, Trophy
} from 'lucide-react';
import { Genre, Song, AppView, Playlist, Recording } from './types';
import { MOCK_SONGS, GENRE_COLORS } from './constants';
import { KaraokeStudio } from './components/KaraokeStudio';
import { ChatCompanion } from './components/ChatCompanion';
import { playUISound } from './sounds';
import { supabase } from './supabase';

declare global {
  interface Window {
    onYouTubeIframeAPIReady: () => void;
    YT: any;
  }
}

const INITIAL_PLAYLISTS: Playlist[] = [
  {
    id: 'pl-1',
    name: 'Midnight Melancholy',
    description: 'Perfect for late night contemplation.',
    coverUrl: 'https://images.unsplash.com/photo-1514525253344-af63f9746779?q=80&w=400&auto=format&fit=crop',
    songIds: ['lana-summertimesadness', 'frank-pink-white', 'asap-lsd']
  }
];

const DeviceWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="min-h-screen w-full bg-[#050505] text-white font-sans relative overflow-hidden flex flex-col">
      {/* Ambient Lighting */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-indigo-600/10 blur-[150px] rounded-full animate-pulse-slow" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-violet-600/10 blur-[150px] rounded-full animate-pulse-slow" style={{ animationDelay: '4s' }} />
      </div>

      {/* Main Content Area - Full Screen */}
      <div className="relative z-10 w-full h-screen flex flex-col overflow-hidden">
        {children}
      </div>
    </div>
  );
};

const App: React.FC = () => {
  const [session, setSession] = useState<any>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [userProfile, setUserProfile] = useState({ name: 'Guest', email: '' });
  const [currentView, setCurrentView] = useState<AppView>('home');
  const [currentGenre, setCurrentGenre] = useState<Genre>('Pop');
  const [currentSong, setCurrentSong] = useState<Song>(MOCK_SONGS[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [karaokeOpen, setKaraokeOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(80);
  const [likedSongIds, setLikedSongIds] = useState<string[]>([]);

  const [userPlaylists, setUserPlaylists] = useState<Playlist[]>(INITIAL_PLAYLISTS);
  const [userRecordings, setUserRecordings] = useState<Recording[]>([]);
  const [isCreatingPlaylist, setIsCreatingPlaylist] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [selectedPlaylistId, setSelectedPlaylistId] = useState<string | null>(null);
  const [queue, setQueue] = useState<Song[]>(MOCK_SONGS.slice(1));

  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [usernameInput, setUsernameInput] = useState('');

  const playerRef = useRef<any>(null);
  const youtubeApiLoaded = useRef(false);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      handleSessionUpdate(session);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      handleSessionUpdate(session);
    });
    return () => subscription.unsubscribe();
  }, []);

  const handleSessionUpdate = (session: any) => {
    setSession(session);
    if (session) {
      setIsLoggedIn(true);
      setUserProfile({
        name: session.user.user_metadata.username || session.user.email.split('@')[0],
        email: session.user.email
      });
      fetchUserData(session.user.id);
    } else {
      setIsLoggedIn(false);
      setUserProfile({ name: 'Guest', email: '' });
      setLikedSongIds([]);
      setUserPlaylists(INITIAL_PLAYLISTS);
      setUserRecordings([]);
    }
  };

  const fetchUserData = async (userId: string) => {
    const { data: likes } = await supabase.from('liked_songs').select('song_id').eq('user_id', userId);
    if (likes) {
      setLikedSongIds(likes.map((l: any) => l.song_id));
    }
    const { data: playlists } = await supabase.from('playlists').select('*').eq('user_id', userId);
    if (playlists) {
      setUserPlaylists([
        ...INITIAL_PLAYLISTS,
        ...playlists.map((p: any) => ({
          id: p.id,
          name: p.name,
          description: p.description,
          coverUrl: p.cover_url || INITIAL_PLAYLISTS[0].coverUrl,
          songIds: p.song_ids || []
        }))
      ]);
    }
    const { data: recordings } = await supabase.from('recordings').select('*').eq('user_id', userId).order('created_at', { ascending: false });
    if (recordings) {
      setUserRecordings(recordings);
    }
  };

  useEffect(() => {
    if (!youtubeApiLoaded.current) {
      const tag = document.createElement('script');
      tag.src = "https://www.youtube.com/iframe_api";
      const firstScriptTag = document.getElementsByTagName('script')[0];
      firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);
      youtubeApiLoaded.current = true;
      window.onYouTubeIframeAPIReady = () => {
        playerRef.current = new window.YT.Player('yt-player', {
          height: '0', width: '0', videoId: currentSong.ytId,
          playerVars: { playsinline: 1, controls: 0, disablekb: 1, fs: 0, rel: 0 },
          events: {
            onReady: (event: any) => event.target.setVolume(volume),
            onStateChange: (event: any) => {
              if (event.data === window.YT.PlayerState.PLAYING) setIsPlaying(true);
              else if (event.data === window.YT.PlayerState.PAUSED) setIsPlaying(false);
              else if (event.data === window.YT.PlayerState.ENDED) handleNextSong();
            }
          }
        });
      };
    }
  }, []);

  useEffect(() => {
    if (playerRef.current && playerRef.current.getPlayerState) {
      const state = playerRef.current.getPlayerState();
      if (isPlaying && state !== window.YT.PlayerState.PLAYING) {
        playerRef.current.playVideo();
      } else if (!isPlaying && state === window.YT.PlayerState.PLAYING) {
        playerRef.current.pauseVideo();
      }
    }
  }, [isPlaying]);

  useEffect(() => {
    if (playerRef.current && playerRef.current.loadVideoById) {
      if (!karaokeOpen) {
        playerRef.current.loadVideoById(currentSong.ytId);
        setCurrentTime(0);
        setProgress(0);
        if (isPlaying) playerRef.current.playVideo();
      } else {
        playerRef.current.pauseVideo();
      }
    }
  }, [currentSong, karaokeOpen]);

  useEffect(() => {
    let interval: any;
    if (isPlaying && playerRef.current?.getCurrentTime) {
      interval = setInterval(() => {
        const time = playerRef.current.getCurrentTime();
        const duration = playerRef.current.getDuration() || currentSong.duration;
        setCurrentTime(time);
        setProgress((time / duration) * 100);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, currentSong.duration]);

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!playerRef.current?.seekTo) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const clickedPercentage = x / rect.width;
    const duration = playerRef.current.getDuration() || currentSong.duration;
    const newTime = clickedPercentage * duration;
    playerRef.current.seekTo(newTime, true);
    setCurrentTime(newTime);
    setProgress(clickedPercentage * 100);
    playUISound('tap');
  };

  const handleNextSong = () => {
    if (queue.length > 0) {
      playUISound('pop');
      const next = queue[0];
      setCurrentSong(next);
      setQueue(prev => prev.slice(1));
      setIsPlaying(true);
    } else {
      setIsPlaying(false);
    }
  };

  const handlePrevSong = () => {
    playUISound('pop');
    playerRef.current?.seekTo(0);
    setCurrentTime(0);
    setProgress(0);
  };

  const playSongWithContext = (song: Song, contextSongs: Song[]) => {
    playUISound('click');
    setCurrentSong(song);
    setIsPlaying(true);
    const songIndex = contextSongs.findIndex(s => s.id === song.id);
    if (songIndex !== -1) {
      setQueue(contextSongs.slice(songIndex + 1));
    }
  };

  const toggleLike = async (id: string, e?: React.MouseEvent) => {
    playUISound('pop');
    if (e) e.stopPropagation();
    if (!session) return;
    const isCurrentlyLiked = likedSongIds.includes(id);
    if (isCurrentlyLiked) {
      setLikedSongIds(prev => prev.filter(i => i !== id));
      await supabase.from('liked_songs').delete().eq('user_id', session.user.id).eq('song_id', id);
    } else {
      setLikedSongIds(prev => [...prev, id]);
      await supabase.from('liked_songs').insert({ user_id: session.user.id, song_id: id });
    }
  };

  const openPlaylist = (id: string) => {
    setSelectedPlaylistId(id);
    setCurrentView('playlist_detail');
    playUISound('click');
  };

  const handleManualAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    playUISound('shimmer-up');
    setIsAuthenticating(true);
    try {
      if (authMode === 'signup') {
        const { error } = await supabase.auth.signUp({
          email: emailInput,
          password: passwordInput,
          options: { data: { username: usernameInput } }
        });
        if (error) alert(error.message); else alert("Verification email sent!");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: emailInput, password: passwordInput });
        if (error) alert(error.message);
      }
    } catch (err) { console.error(err); } finally { setIsAuthenticating(false); }
  };

  const handleLogout = async () => {
    playUISound('shimmer-down');
    await supabase.auth.signOut();
    setProfileOpen(false);
  };

  const handleCreatePlaylist = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlaylistName.trim() || !session) return;
    playUISound('pop');
    const { data } = await supabase.from('playlists').insert({
      user_id: session.user.id, name: newPlaylistName, description: 'Your custom energy mix.',
      cover_url: INITIAL_PLAYLISTS[0].coverUrl, song_ids: []
    }).select().single();
    if (data) {
      setUserPlaylists(prev => [{ id: data.id, name: data.name, description: data.description, coverUrl: data.cover_url, songIds: data.song_ids }, ...prev]);
    }
    setNewPlaylistName('');
    setIsCreatingPlaylist(false);
  };

  const currentPlaylist = userPlaylists.find(pl => pl.id === selectedPlaylistId);
  const playlistSongs = currentPlaylist ? MOCK_SONGS.filter(s => currentPlaylist.songIds.includes(s.id)) : [];
  const likedSongs = MOCK_SONGS.filter(s => likedSongIds.includes(s.id));

  if (!isLoggedIn) {
    return (
      <DeviceWrapper>
        <div className="h-full flex items-center justify-center p-6 bg-black transition-colors duration-500 relative overflow-hidden">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-600/20 blur-[120px] rounded-full animate-pulse-slow" />
          <div className="w-full max-w-md p-10 rounded-[3rem] bg-white/5 border border-white/10 backdrop-blur-xl relative z-10 animate-in zoom-in fade-in">
            <div className="flex flex-col items-center mb-10">
              <div className="relative w-16 h-16 flex items-center justify-center mb-6">
                <div className="absolute inset-0 tune-logo-gradient rounded-[1.5rem] rotate-12 shadow-2xl shadow-indigo-500/40" />
                <div className="absolute inset-0 bg-black rounded-[1.5rem] scale-[0.85] flex items-center justify-center z-10">
                  <Music size={28} className="text-indigo-400" strokeWidth={3} />
                </div>
              </div>
              <h1 className="text-4xl font-black tracking-tighter bg-gradient-to-r from-white via-zinc-200 to-zinc-500 bg-clip-text text-transparent">PlengChet</h1>
            </div>
            <form onSubmit={handleManualAuth} className="space-y-6">
              {authMode === 'signup' && (
                <input
                  type="text"
                  placeholder="Username"
                  value={usernameInput}
                  onChange={(e) => setUsernameInput(e.target.value)}
                  className="w-full py-4 px-6 rounded-2xl bg-black/40 border border-white/5 text-white focus:outline-none"
                />
              )}
              <input
                type="email"
                placeholder="Email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                className="w-full py-4 px-6 rounded-2xl bg-black/40 border border-white/5 text-white focus:outline-none"
              />
              <input
                type="password"
                placeholder="Password"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                className="w-full py-4 px-6 rounded-2xl bg-black/40 border border-white/5 text-white focus:outline-none"
              />
              <button
                type="submit"
                disabled={isAuthenticating}
                className="w-full py-5 bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-black rounded-3xl hover:scale-[1.02] shadow-xl flex items-center justify-center gap-3 uppercase tracking-widest text-sm disabled:opacity-50"
              >
                {isAuthenticating ? <Loader2 size={18} className="animate-spin" /> : <>{authMode === 'login' ? 'Log In' : 'Sign Up'} <ArrowRight size={18} /></>}
              </button>
            </form>
            <div className="mt-10 text-center">
              <button
                onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')}
                className="text-indigo-500 font-black hover:underline uppercase tracking-widest text-[10px]"
              >
                {authMode === 'login' ? 'Create Account' : 'Back to Login'}
              </button>
            </div>
          </div>
        </div>
      </DeviceWrapper>
    );
  }

  return (
    <DeviceWrapper>
      <div className="flex h-full bg-black text-white font-sans overflow-hidden relative">
        <div id="yt-player" className="absolute -top-[1000px] pointer-events-none opacity-0"></div>
        <nav className="w-64 bg-black border-white/5 border-r flex flex-col p-6 hidden lg:flex">
          <div className="flex items-center gap-3 mb-10 cursor-pointer" onClick={() => setCurrentView('home')}>
            <div className="w-10 h-10 tune-logo-gradient rounded-xl flex items-center justify-center text-white shadow-lg">
              <Music size={18} />
            </div>
            <span className="text-xl font-black tracking-tighter bg-gradient-to-r from-white via-zinc-200 to-zinc-500 bg-clip-text text-transparent">PlengChet</span>
          </div>
          <div className="space-y-6 flex-1 overflow-y-auto scrollbar-hide">
            <NavItem icon={<Home size={20} />} label="Home" active={currentView === 'home'} onClick={() => setCurrentView('home')} />
            <NavItem icon={<Search size={20} />} label="Discover" active={currentView === 'discover'} onClick={() => setCurrentView('discover')} />
            <NavItem icon={<Library size={20} />} label="Library" active={currentView === 'library' || currentView === 'liked'} onClick={() => setCurrentView('library')} />
            <NavItem icon={<Mic2 size={20} className="text-indigo-400" />} label="Recordings" active={currentView === 'recordings'} onClick={() => setCurrentView('recordings')} />
          </div>
        </nav>
        <main className="flex-1 overflow-y-auto relative pb-32 h-full scrollbar-hide">
          <header className="flex items-center justify-between p-4 md:p-8 sticky top-0 z-30 bg-black/20 border-white/5 backdrop-blur-md border-b">
            <h2 className="text-lg font-black tracking-tight uppercase flex items-center gap-2">
              <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-pulse" />
              {currentView.replace('_', ' ')}
            </h2>
            <button onClick={() => setProfileOpen(true)} className="p-1 pr-4 bg-white/5 border border-white/10 rounded-full flex items-center gap-3 shadow-xl transition-all hover:scale-105">
              <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-white"><User size={14} /></div>
              <span className="text-xs font-bold">{userProfile.name}</span>
            </button>
          </header>
          <div className="p-4 md:p-8 max-w-7xl mx-auto flex flex-col lg:flex-row gap-8">
            <div className="flex-[2] space-y-12 min-h-[60vh]">
              {currentView === 'home' && (
                <>
                  <section className="relative overflow-hidden group">
                    <div className={`p-10 rounded-[3rem] bg-gradient-to-br ${GENRE_COLORS[currentGenre]} relative border border-white/10 shadow-2xl overflow-hidden`}>
                      <div className="relative z-10 flex flex-col sm:flex-row items-center gap-10">
                        <img src={currentSong.coverUrl} className="w-48 h-48 md:w-64 md:h-64 rounded-[2.5rem] shadow-2xl object-cover" alt="" />
                        <div className="text-center sm:text-left space-y-6 flex-1 text-white">
                          <div>
                            <h1 className="text-4xl md:text-6xl font-black leading-none tracking-tighter truncate">{currentSong.title}</h1>
                            <p className="text-lg md:text-2xl opacity-80 font-bold">{currentSong.artist}</p>
                          </div>
                          <div className="flex flex-wrap gap-4 justify-center sm:justify-start">
                            <button onClick={() => setIsPlaying(!isPlaying)} className="px-10 py-4 bg-white text-black font-black rounded-2xl flex items-center gap-3 shadow-2xl transition-all active:scale-95">
                              {isPlaying ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
                              {isPlaying ? 'PAUSE' : 'PLAY'}
                            </button>
                            <button onClick={() => setKaraokeOpen(true)} className="px-8 py-4 bg-white/10 backdrop-blur-md rounded-2xl font-black uppercase tracking-widest text-[10px] text-white">Karaoke</button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </section>
                  <section className="space-y-8">
                    <h3 className="text-3xl font-black tracking-tighter">Your Vibe Mix</h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-8">
                      {MOCK_SONGS.slice(0, 6).map(song => (
                        <SongCard key={song.id} song={song} isLiked={likedSongIds.includes(song.id)} onToggleLike={toggleLike} onClick={() => playSongWithContext(song, MOCK_SONGS)} />
                      ))}
                    </div>
                  </section>
                </>
              )}
              {currentView === 'recordings' && (
                <section className="space-y-12 animate-in fade-in slide-in-from-bottom-10">
                  <h1 className="text-5xl font-black tracking-tighter">My Sessions</h1>
                  {userRecordings.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      {userRecordings.map(rec => (
                        <div key={rec.id} className="bg-white/5 border border-white/5 p-6 rounded-[2.5rem] flex items-center gap-6">
                          <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-500"><Mic2 size={32} /></div>
                          <div className="flex-1 min-w-0">
                            <h4 className="font-black text-lg truncate">{rec.songTitle}</h4>
                            <p className="text-sm text-zinc-500 font-bold">{rec.artist}</p>
                            <div className="flex items-center gap-4 mt-2 text-[10px] font-black uppercase text-zinc-500">
                              <span><Calendar size={12} className="inline mr-1" />{rec.date}</span>
                              <span className="text-indigo-500"><Trophy size={12} className="inline mr-1" />{rec.score}%</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="py-20 text-center opacity-40 flex flex-col items-center gap-4">
                      <Mic2 size={48} />
                      <p className="font-black">No recordings yet.</p>
                    </div>
                  )}
                </section>
              )}
              {currentView === 'library' && (
                <section className="space-y-12 animate-in fade-in slide-in-from-bottom-10">
                  <div className="flex items-center justify-between">
                    <h1 className="text-5xl font-black tracking-tighter">Library</h1>
                    <button onClick={() => setIsCreatingPlaylist(true)} className="px-6 py-2 bg-indigo-600 text-white rounded-xl text-xs font-black uppercase">
                      <Plus size={16} className="inline mr-2" /> New Mix
                    </button>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-8">
                    <div onClick={() => setCurrentView('liked')} className="p-5 rounded-[2.5rem] cursor-pointer bg-gradient-to-br from-rose-500 to-indigo-600 aspect-square flex flex-col justify-end transition-all active:scale-95 shadow-xl">
                      <Heart size={48} fill="white" className="mb-4" />
                      <h4 className="font-black text-2xl text-white leading-none">Liked</h4>
                      <p className="text-sm text-white/70 font-bold">{likedSongIds.length} tracks</p>
                    </div>
                    {userPlaylists.map(pl => (
                      <div key={pl.id} onClick={() => openPlaylist(pl.id)} className="bg-white/5 border border-white/5 p-5 rounded-[2.5rem] cursor-pointer transition-all active:scale-95 hover:border-indigo-500/30">
                        <img src={pl.coverUrl} className="w-full aspect-square object-cover rounded-[1.8rem] mb-4 shadow-xl" alt="" />
                        <h4 className="font-black text-xl truncate">{pl.name}</h4>
                        <p className="text-xs text-zinc-500 font-bold truncate">{pl.songIds.length} tracks</p>
                      </div>
                    ))}
                  </div>
                </section>
              )}
              {currentView === 'liked' && (
                <section className="space-y-12 animate-in fade-in slide-in-from-bottom-10">
                  <div className="flex items-center justify-between">
                    <button onClick={() => setCurrentView('library')} className="flex items-center gap-2 text-xs font-black uppercase opacity-60 hover:opacity-100 transition-all">
                      <ChevronLeft size={16} /> Back
                    </button>
                    <h1 className="text-5xl font-black tracking-tighter">Liked Tracks</h1>
                    <div className="w-10" />
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-8">
                    {likedSongs.length > 0 ? likedSongs.map(song => (
                      <SongCard key={song.id} song={song} isLiked={true} onToggleLike={toggleLike} onClick={() => playSongWithContext(song, likedSongs)} />
                    )) : (
                      <div className="col-span-full py-20 text-center opacity-40 flex flex-col items-center gap-4">
                        <Heart size={48} />
                        <p className="font-black">No liked tracks yet.</p>
                      </div>
                    )}
                  </div>
                </section>
              )}
              {currentView === 'playlist_detail' && currentPlaylist && (
                <section className="space-y-12 animate-in fade-in slide-in-from-bottom-10">
                  <div className="flex flex-col md:flex-row gap-8 items-end">
                    <img src={currentPlaylist.coverUrl} className="w-48 h-48 rounded-[2.5rem] shadow-2xl object-cover border border-white/10" alt="" />
                    <div className="flex-1 space-y-2">
                      <p className="text-[10px] font-black uppercase tracking-widest text-indigo-500">Playlist</p>
                      <h1 className="text-5xl font-black tracking-tighter">{currentPlaylist.name}</h1>
                      <p className="text-zinc-500 font-bold">{currentPlaylist.description}</p>
                      <div className="flex items-center gap-4 mt-4">
                        <button
                          onClick={() => playlistSongs.length > 0 && playSongWithContext(playlistSongs[0], playlistSongs)}
                          className="px-8 py-3 bg-indigo-600 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-lg active:scale-95"
                        >
                          Play All
                        </button>
                        <button onClick={() => setCurrentView('library')} className="px-8 py-3 bg-white/5 border border-white/10 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-white/10">Back</button>
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-8">
                    {playlistSongs.length > 0 ? playlistSongs.map(song => (
                      <SongCard key={song.id} song={song} isLiked={likedSongIds.includes(song.id)} onToggleLike={toggleLike} onClick={() => playSongWithContext(song, playlistSongs)} />
                    )) : (
                      <div className="col-span-full py-20 text-center opacity-40 flex flex-col items-center gap-4">
                        <Music size={48} />
                        <p className="font-black">This playlist is empty.</p>
                      </div>
                    )}
                  </div>
                </section>
              )}
            </div>
            <aside className="hidden lg:flex flex-1 max-w-sm h-full flex-col sticky top-0">
              <ChatCompanion currentGenre={currentGenre} onPlaySong={(s) => playSongWithContext(s, MOCK_SONGS)} theme="dark" />
            </aside>
          </div>
        </main>
        <footer className="h-28 bg-black/80 backdrop-blur-3xl border-white/10 border-t flex items-center justify-between px-10 absolute bottom-0 w-full z-40 transition-all">
          <div className="flex items-center gap-6 w-1/4 min-w-0">
            <img src={currentSong.coverUrl} className="w-16 h-16 rounded-2xl object-cover shadow-xl border border-white/10" alt="" />
            <div className="min-w-0">
              <h4 className="font-black text-base truncate">{currentSong.title}</h4>
              <p className="text-[10px] text-zinc-500 font-black uppercase tracking-widest truncate">{currentSong.artist}</p>
            </div>
          </div>
          <div className="flex flex-col items-center gap-2 w-2/4">
            <div className="flex items-center gap-8">
              <button onClick={handlePrevSong} className="text-zinc-600 hover:text-white transition-all"><SkipBack size={24} fill="currentColor" /></button>
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className="w-14 h-14 bg-white text-black rounded-2xl flex items-center justify-center hover:scale-105 transition-all shadow-xl active:scale-90"
              >
                {isPlaying ? <Pause size={28} fill="currentColor" /> : <Play size={28} fill="currentColor" />}
              </button>
              <button onClick={handleNextSong} className="text-zinc-600 hover:text-white transition-all"><SkipForward size={24} fill="currentColor" /></button>
            </div>
            <div className="w-full max-w-md flex items-center gap-4">
              <span className="text-[10px] font-black text-zinc-600 w-10 text-right">{formatTime(currentTime)}</span>
              <div onClick={handleSeek} className="flex-1 h-1.5 bg-zinc-900 rounded-full overflow-hidden relative cursor-pointer">
                <div className="h-full bg-white transition-all duration-300" style={{ width: `${progress}%` }} />
              </div>
              <span className="text-[10px] font-black text-zinc-600 w-10">{formatTime(currentSong.duration)}</span>
            </div>
          </div>
          <div className="flex items-center justify-end gap-10 w-1/4">
            <button className="text-zinc-600 hover:text-white"><ListMusic size={24} /></button>
            <div className="flex items-center gap-3">
              <Volume2 size={20} className="text-zinc-600" />
              <div className="w-24 h-1 bg-zinc-900 rounded-full overflow-hidden relative group">
                <div className="h-full bg-white" style={{ width: `${volume}%` }} />
                <input
                  type="range" min="0" max="100" value={volume}
                  onChange={(e) => {
                    const v = parseInt(e.target.value);
                    setVolume(v);
                    playerRef.current?.setVolume?.(v);
                  }}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
              </div>
            </div>
          </div>
        </footer>

        {isCreatingPlaylist && (
          <div className="absolute inset-0 z-[70] flex items-center justify-center p-6">
            <div className="absolute inset-0 bg-black/80 backdrop-blur-xl" onClick={() => setIsCreatingPlaylist(false)} />
            <form onSubmit={handleCreatePlaylist} className="w-full max-w-sm bg-zinc-900 border border-white/10 rounded-[3rem] p-10 relative z-10 shadow-2xl animate-in zoom-in">
              <h3 className="text-3xl font-black mb-8 tracking-tighter">New Energy Mix</h3>
              <input
                required type="text" placeholder="Mix Name" value={newPlaylistName}
                onChange={(e) => setNewPlaylistName(e.target.value)}
                className="w-full py-4 px-6 rounded-2xl bg-black/40 border border-white/5 text-white mb-6 focus:outline-none"
              />
              <button type="submit" className="w-full py-5 bg-indigo-600 text-white font-black rounded-2xl uppercase tracking-widest text-[10px] shadow-lg active:scale-95">Create Mix</button>
            </form>
          </div>
        )}

        {profileOpen && (
          <div className="absolute inset-0 z-[70] flex items-center justify-center p-6">
            <div className="absolute inset-0 bg-black/80 backdrop-blur-xl" onClick={() => setProfileOpen(false)} />
            <div className="w-full max-w-sm bg-zinc-900 border border-white/10 rounded-[3rem] p-10 relative z-10 animate-in zoom-in">
              <div className="flex flex-col items-center gap-6">
                <div className="w-20 h-20 rounded-3xl bg-indigo-500 flex items-center justify-center text-white">
                  <User size={40} />
                </div>
                <div className="text-center">
                  <h3 className="text-2xl font-black">{userProfile.name}</h3>
                  <p className="text-xs text-zinc-500 font-bold">{userProfile.email}</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full py-4 px-6 rounded-2xl bg-rose-500/10 text-rose-500 flex items-center justify-between text-[10px] font-black uppercase tracking-widest shadow-sm active:scale-95"
                >
                  Logout <LogOut size={16} />
                </button>
              </div>
            </div>
          </div>
        )}

        {karaokeOpen && (
          <div className="absolute inset-0 z-[100] overflow-y-auto scrollbar-hide">
            <KaraokeStudio song={currentSong} onClose={() => setKaraokeOpen(false)} theme="dark" userId={session?.user?.id} />
          </div>
        )}
      </div>
    </DeviceWrapper>
  );
};

const NavItem: React.FC<{ icon: React.ReactNode; label: string; active?: boolean; onClick?: () => void }> = ({ icon, label, active, onClick }) => {
  return (
    <button onClick={onClick} className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl transition-all active:scale-95 ${active ? 'bg-white/10 text-white shadow-xl' : 'text-zinc-500 hover:text-white'}`}>
      <div className={active ? 'scale-110' : ''}>{icon}</div>
      <span className="font-black text-sm tracking-tight">{label}</span>
    </button>
  );
};

const SongCard: React.FC<{ song: Song; isLiked: boolean; onToggleLike: (id: string, e?: React.MouseEvent) => void; onClick: () => void }> = ({ song, isLiked, onToggleLike, onClick }) => {
  return (
    <div onClick={onClick} className="group bg-white/5 border border-white/5 p-5 rounded-[2.5rem] cursor-pointer relative shadow-lg active:scale-95 transition-all overflow-hidden">
      <div className="relative overflow-hidden rounded-[1.8rem] mb-5 aspect-square shadow-xl">
        <img src={song.coverUrl} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" alt="" />
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center text-black shadow-2xl transform scale-90 group-hover:scale-100 transition-transform">
            <Play size={28} fill="currentColor" />
          </div>
        </div>
        <button
          onClick={(e) => onToggleLike(song.id, e)}
          className={`absolute top-4 right-4 p-2.5 rounded-xl backdrop-blur-md transition-all ${isLiked ? 'bg-rose-500 text-white shadow-lg' : 'bg-black/20 text-white hover:bg-black/40'}`}
        >
          <Heart size={16} fill={isLiked ? "currentColor" : "none"} />
        </button>
      </div>
      <h4 className="font-black text-lg truncate mb-1">{song.title}</h4>
      <p className="text-sm text-zinc-500 font-bold truncate uppercase tracking-widest">{song.artist}</p>
    </div>
  );
};

export default App;
