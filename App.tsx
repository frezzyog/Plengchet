import React, { useState, useEffect, useRef } from 'react';
import {
  Play, Pause, SkipBack, SkipForward, Volume2, Mic2,
  Heart, Share2, MoreHorizontal, User, Settings,
  Search, Home, Library, Disc, X, Loader2, ArrowRight,
  Music, Users, PlusCircle, LogIn, Check, LogOut, Calendar, Trophy, Plus, ChevronLeft, ListMusic // Added new icons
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

// Loading Screen Component
const LoadingScreen: React.FC = () => {
  return (
    <div className="fixed inset-0 z-[100] bg-[#050505] flex flex-col items-center justify-center fade-in overflow-hidden">
      {/* Flowing Tune Background Effect */}
      <div className="absolute inset-0 flex items-center justify-center opacity-30">
        <div className="absolute w-[600px] h-[600px] border-[1px] border-indigo-500/30 rounded-full animate-pulse-slow" />
        <div className="absolute w-[450px] h-[450px] border-[2px] border-indigo-400/20 rounded-[40%] animate-spin-slow" />
        <div className="absolute w-[450px] h-[450px] border-[2px] border-violet-400/20 rounded-[45%] animate-spin-slow" style={{ animationDirection: 'reverse', animationDuration: '12s' }} />
        <div className="absolute w-[300px] h-[300px] bg-indigo-500/10 blur-[80px] rounded-full animate-pulse" />
      </div>

      <div className="relative z-10 flex flex-col items-center gap-10">
        {/* Logo Container */}
        <div className="relative w-32 h-32 flex items-center justify-center">
          <div className="absolute inset-0 tune-logo-gradient rounded-[2.5rem] rotate-12 blur-lg opacity-50 animate-pulse" />
          <div className="absolute inset-0 tune-logo-gradient rounded-[2.5rem] rotate-12 shadow-2xl shadow-indigo-500/40" />
          <div className="absolute inset-0 bg-black rounded-[2.5rem] scale-[0.9] flex items-center justify-center z-10">
            <Music size={56} className="text-indigo-400" strokeWidth={2.5} />
          </div>
        </div>

        {/* Text */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-black tracking-tighter bg-gradient-to-r from-white via-indigo-200 to-indigo-400 bg-clip-text text-transparent">
            PlengChet
          </h1>
          <p className="text-xs text-indigo-400/60 font-black uppercase tracking-widest animate-pulse">
            Tune into your soul...
          </p>
        </div>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  const [session, setSession] = useState<any>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [appLoading, setAppLoading] = useState(true);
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
  /* Duo Room State */
  const [duoModalOpen, setDuoModalOpen] = useState(false);
  const [duoAction, setDuoAction] = useState<'menu' | 'create' | 'join'>('menu');
  const [roomCode, setRoomCode] = useState('');
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [isDuoConnected, setIsDuoConnected] = useState(false);
  const [singingMode, setSingingMode] = useState<'Solo' | 'Duo'>('Solo'); // New State for Solo/Duo

  const [userPlaylists, setUserPlaylists] = useState<Playlist[]>(INITIAL_PLAYLISTS);
  const [userRecordings, setUserRecordings] = useState<Recording[]>([]);
  const [isCreatingPlaylist, setIsCreatingPlaylist] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [selectedPlaylistId, setSelectedPlaylistId] = useState<string | null>(null);
  const [queue, setQueue] = useState<Song[]>(MOCK_SONGS.slice(1));

  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [usernameInput, setUsernameInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Initial App Load Simulation
  useEffect(() => {
    const loadApp = async () => {
      await new Promise(resolve => setTimeout(resolve, 3500));
      setAppLoading(false);
    };
    loadApp();
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')} `;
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

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    // ReactPlayer seek would require ref - keeping simple for now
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
          options: {
            data: { username: usernameInput },
            emailRedirectTo: undefined // Disable email confirmation
          }
        });
        if (error) alert(error.message); else alert("Account created successfully! You can now login.");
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

  const handleDuoSelection = () => {
    setSingingMode('Duo');
    setDuoModalOpen(true);
    setDuoAction('menu');
  };

  const createRoom = () => {
    // Generate a random 4-digit code
    const code = Math.floor(1000 + Math.random() * 9000).toString();
    setRoomCode(code);
    setDuoAction('create');
    // Simulate waiting for connection
    setTimeout(() => {
      setIsDuoConnected(true);
      playUISound('shimmer-up');
    }, 3000); // Simulate partner joining after 3s
  };

  const joinRoom = () => {
    setDuoAction('join');
    setJoinCodeInput('');
  };

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (joinCodeInput.length === 4) {
      setIsDuoConnected(true);
      playUISound('shimmer-up');
      // In a real app, verify code here
    }
  };

  const startDuoSession = () => {
    setDuoModalOpen(false);
    setKaraokeOpen(true);
  };

  const currentPlaylist = userPlaylists.find(pl => pl.id === selectedPlaylistId);
  const playlistSongs = currentPlaylist ? MOCK_SONGS.filter(s => currentPlaylist.songIds.includes(s.id)) : [];
  const likedSongs = MOCK_SONGS.filter(s => likedSongIds.includes(s.id));

  if (appLoading) {
    return <LoadingScreen />;
  }

  if (!isLoggedIn) {
    return (
      <DeviceWrapper>
        <div className="h-full flex items-center justify-center p-6 bg-transparent transition-colors duration-500 relative overflow-hidden">
          {/* Main Login Card - Transparent/Glass */}
          <div className="w-full max-w-md p-10 relative z-10 animate-in zoom-in fade-in">
            {/* Logo Area */}
            <div className="flex flex-col items-center mb-10">
              <div className="relative w-20 h-20 flex items-center justify-center mb-6">
                <div className="absolute inset-0 tune-logo-gradient rounded-[2rem] rotate-12 blur-lg opacity-40" />
                <div className="absolute inset-0 tune-logo-gradient rounded-[2rem] rotate-12 shadow-2xl" />
                <div className="absolute inset-0 bg-black rounded-[2rem] scale-[0.85] flex items-center justify-center z-10">
                  <Music size={32} className="text-indigo-400" strokeWidth={3} />
                </div>
              </div>
              <h1 className="text-5xl font-black tracking-tighter bg-gradient-to-r from-white via-indigo-200 to-indigo-500 bg-clip-text text-transparent">PlengChet</h1>
            </div>

            {/* Form */}
            <form onSubmit={handleManualAuth} className="space-y-6">
              <div className="space-y-4">
                {authMode === 'signup' && (
                  <input
                    type="text"
                    placeholder="Username"
                    value={usernameInput}
                    onChange={(e) => setUsernameInput(e.target.value)}
                    className="w-full py-4 px-6 rounded-2xl bg-white/5 border border-white/10 text-white placeholder:text-zinc-600 focus:outline-none focus:border-indigo-500/50 focus:bg-white/10 transition-all font-bold"
                  />
                )}
                <input
                  type="email"
                  placeholder="Email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  className="w-full py-4 px-6 rounded-2xl bg-white/5 border border-white/10 text-white placeholder:text-zinc-600 focus:outline-none focus:border-indigo-500/50 focus:bg-white/10 transition-all font-bold"
                />
                <input
                  type="password"
                  placeholder="Password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className="w-full py-4 px-6 rounded-2xl bg-white/5 border border-white/10 text-white placeholder:text-zinc-600 focus:outline-none focus:border-indigo-500/50 focus:bg-white/10 transition-all font-bold"
                />
              </div>

              <button
                type="submit"
                disabled={isAuthenticating}
                className="w-full py-5 bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-black rounded-3xl hover:scale-[1.02] shadow-xl flex items-center justify-center gap-3 uppercase tracking-widest text-sm disabled:opacity-50 transition-transform active:scale-95"
              >
                {isAuthenticating ? <Loader2 size={18} className="animate-spin" /> : <>{authMode === 'login' ? 'Enter' : 'Join'} <ArrowRight size={18} /></>}
              </button>
            </form>

            <div className="mt-10 text-center">
              <button
                onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')}
                className="text-zinc-500 font-bold hover:text-white transition-colors"
              >
                {authMode === 'login' ? 'New here? Create Account' : 'Already have an account? Login'}
              </button>
            </div>
          </div>
        </div>
      </DeviceWrapper>
    );
  }

  return (
    <DeviceWrapper>
      {/* Duo Room Modal */}
      {duoModalOpen && (
        <div className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-[#111] border border-white/10 p-8 rounded-[2.5rem] w-full max-w-md relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />

            <button
              onClick={() => { setDuoModalOpen(false); setSingingMode('Solo'); }}
              className="absolute top-6 right-6 text-zinc-500 hover:text-white"
            >
              <X size={24} />
            </button>

            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-indigo-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4 text-indigo-400">
                <Users size={32} />
              </div>
              <h2 className="text-2xl font-black uppercase tracking-tight">Duo Mode</h2>
              <p className="text-zinc-400 text-sm font-bold mt-2">Sing together, miles apart.</p>
            </div>

            {duoAction === 'menu' && (
              <div className="space-y-4">
                <button onClick={createRoom} className="w-full py-6 bg-white/5 hover:bg-white/10 border border-white/5 rounded-3xl flex flex-col items-center gap-2 transition-all hover:scale-[1.02] group">
                  <PlusCircle size={32} className="text-indigo-400 group-hover:scale-110 transition-transform" />
                  <span className="font-black uppercase tracking-widest text-sm">Create Room</span>
                </button>
                <div className="relative flex items-center justify-center">
                  <div className="h-[1px] bg-white/10 w-full absolute" />
                  <span className="bg-[#111] px-4 z-10 text-xs font-bold text-zinc-600 uppercase">Or</span>
                </div>
                <button onClick={joinRoom} className="w-full py-6 bg-white/5 hover:bg-white/10 border border-white/5 rounded-3xl flex flex-col items-center gap-2 transition-all hover:scale-[1.02] group">
                  <LogIn size={32} className="text-pink-400 group-hover:scale-110 transition-transform" />
                  <span className="font-black uppercase tracking-widest text-sm">Join Room</span>
                </button>
              </div>
            )}

            {duoAction === 'create' && (
              <div className="space-y-8 text-center animate-in slide-in-from-bottom-10">
                <div>
                  <p className="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-2">Your Room Code</p>
                  <div className="text-5xl font-black tracking-widest text-indigo-400 bg-black/30 py-4 rounded-xl border border-indigo-500/20">
                    {roomCode}
                  </div>
                </div>

                {!isDuoConnected ? (
                  <div className="flex items-center justify-center gap-3 text-zinc-400 animate-pulse">
                    <Loader2 size={18} className="animate-spin" />
                    <span className="text-xs font-bold uppercase">Waiting for partner...</span>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="flex items-center justify-center gap-3 text-green-400 bg-green-500/10 py-3 rounded-xl border border-green-500/20">
                      <Check size={18} />
                      <span className="text-sm font-black uppercase">Partner Connected!</span>
                    </div>
                    <button onClick={startDuoSession} className="w-full py-4 bg-indigo-600 text-white font-black rounded-xl uppercase tracking-widest shadow-lg hover:bg-indigo-500 transition-all">
                      Start Singing
                    </button>
                  </div>
                )}

                <button onClick={() => setDuoAction('menu')} className="text-zinc-500 text-xs font-bold hover:text-white">Back</button>
              </div>
            )}

            {duoAction === 'join' && (
              <form onSubmit={handleJoinSubmit} className="space-y-6 text-center animate-in slide-in-from-bottom-10">
                <div className="space-y-2">
                  <label className="text-zinc-500 text-xs font-bold uppercase tracking-widest">Enter Room Code</label>
                  <input
                    type="text"
                    maxLength={4}
                    value={joinCodeInput}
                    onChange={(e) => setJoinCodeInput(e.target.value)}
                    placeholder="0000"
                    className="w-full text-center text-4xl font-black tracking-[0.5em] bg-black/30 border border-white/10 rounded-2xl py-4 focus:outline-none focus:border-indigo-500 transition-all"
                    autoFocus
                  />
                </div>

                {isDuoConnected ? (
                  <div className="space-y-6">
                    <div className="flex items-center justify-center gap-3 text-green-400 bg-green-500/10 py-3 rounded-xl border border-green-500/20">
                      <Check size={18} />
                      <span className="text-sm font-black uppercase">Connected!</span>
                    </div>
                    <button onClick={startDuoSession} type="button" className="w-full py-4 bg-indigo-600 text-white font-black rounded-xl uppercase tracking-widest shadow-lg hover:bg-indigo-500 transition-all">
                      Join Session
                    </button>
                  </div>
                ) : (
                  <button type="submit" disabled={joinCodeInput.length !== 4} className="w-full py-4 bg-white/10 text-white font-black rounded-xl uppercase tracking-widest disabled:opacity-50 hover:bg-white/20 transition-all">
                    Connect
                  </button>
                )}

                <button onClick={() => setDuoAction('menu')} type="button" className="text-zinc-500 text-xs font-bold hover:text-white">Back</button>
              </form>
            )}
          </div>
        </div>
      )}

      <div className="flex h-full text-white font-sans overflow-hidden relative">
        {/* Hidden YouTube Player - Audio Only (Technically visible for browser policy) */}
        <div style={{ position: 'fixed', bottom: 0, right: 0, width: 1, height: 1, opacity: 0.001, pointerEvents: 'none', zIndex: -1 }}>
          <iframe
            width="100%"
            height="100%"
            src={`https://www.youtube.com/embed/${currentSong.ytId}?autoplay=${isPlaying ? 1 : 0}`}
            title={currentSong.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>

        {/* Sidebar Navigation */}
        <nav className="w-72 border-r border-white/5 flex flex-col p-8 hidden lg:flex bg-[#0A0A0A]/80 backdrop-blur-2xl z-20 relative overflow-hidden">
          {/* Ambient Glow */}
          <div className="absolute top-0 left-0 w-full h-96 bg-purple-600/10 blur-[100px] pointer-events-none" />

          <div className="flex items-center gap-4 mb-12 cursor-pointer group" onClick={() => setCurrentView('home')}>
            <div className="w-12 h-12 tune-logo-gradient rounded-2xl flex items-center justify-center text-white shadow-2xl shadow-purple-500/20 group-hover:scale-105 transition-transform duration-500">
              <Music size={22} fill="white" />
            </div>
            <div className="flex flex-col">
              <span className="text-2xl font-black tracking-tighter bg-gradient-to-r from-white via-zinc-200 to-zinc-500 bg-clip-text text-transparent">PlengChet</span>
              <span className="text-[10px] font-bold tracking-widest text-white/30 uppercase">Music AI</span>
            </div>
          </div>

          <div className="space-y-2 flex-1 overflow-y-auto scrollbar-hide relative z-10">
            <div className="text-xs font-bold text-white/40 uppercase tracking-widest mb-6 pl-4">Menu</div>
            <NavItem
              icon={<Home size={22} />}
              label="Home"
              active={currentView === 'home'}
              onClick={() => setCurrentView('home')}
            />
            <NavItem
              icon={<Search size={22} />}
              label="Discover"
              active={currentView === 'discover'}
              onClick={() => setCurrentView('discover')}
            />
            <NavItem
              icon={<Library size={22} />}
              label="Library"
              active={currentView === 'library' || currentView === 'liked'}
              onClick={() => setCurrentView('library')}
            />

            <div className="text-xs font-bold text-white/40 uppercase tracking-widest mt-10 mb-6 pl-4">Your Stuff</div>
            <NavItem
              icon={<Mic2 size={22} className="text-indigo-400" />}
              label="Recordings"
              active={currentView === 'recordings'}
              onClick={() => setCurrentView('recordings')}
            />
            <NavItem
              icon={<Heart size={22} className="text-rose-500" />}
              label="Liked Songs"
              active={currentView === 'liked'}
              onClick={() => setCurrentView('liked')}
            />
          </div>

          {/* User Mini Profile */}
          <div className="mt-8 pt-8 border-t border-white/5 relative z-10">
            <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors cursor-pointer group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-lg">
                <User size={18} />
              </div>
              <div className="flex-1 overflow-hidden">
                <div className="text-sm font-bold truncate group-hover:text-white transition-colors">{userProfile.name}</div>
                <div className="text-[10px] font-medium text-white/50 truncate">Premium Member</div>
              </div>
              <Settings size={16} className="text-white/30 group-hover:text-white transition-colors" />
            </div>
          </div>
        </nav>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto relative pb-32 h-full scrollbar-hide">
          <header className="flex items-center justify-between p-4 md:p-8 sticky top-0 z-30 bg-black/40 backdrop-blur-xl border-b border-white/5">
            <h2 className="text-lg font-black tracking-tight uppercase flex items-center gap-2">
              <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-pulse" />
              {currentView.replace('_', ' ')}
            </h2>
            <button onClick={() => setProfileOpen(true)} className="p-1 pr-4 bg-white/5 border border-white/10 rounded-full flex items-center gap-3 shadow-xl transition-all hover:scale-105 hover:bg-white/10">
              <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-white"><User size={14} /></div>
              <span className="text-xs font-bold">{userProfile.name}</span>
            </button>
          </header>

          <div className="p-4 md:p-8 max-w-7xl mx-auto flex flex-col lg:flex-row gap-8">
            <div className="flex-[2] space-y-12 min-h-[60vh]">
              {currentView === 'home' && (
                <>
                  <section className="relative overflow-hidden group">
                    <div className={`p-10 rounded-[3rem] bg-gradient-to-br ${GENRE_COLORS[currentGenre]} relative border border-white/10 shadow-2xl overflow-hidden transition-all duration-500`}>
                      <div className="relative z-10 flex flex-col sm:flex-row items-center gap-10">
                        <img src={currentSong.coverUrl} className="w-48 h-48 md:w-64 md:h-64 rounded-[2.5rem] shadow-2xl object-cover" alt="" />
                        <div className="text-center sm:text-left space-y-6 flex-1 text-white">
                          <div>
                            <h1 className="text-4xl md:text-6xl font-black leading-none tracking-tighter truncate drop-shadow-lg">{currentSong.title}</h1>
                            <p className="text-lg md:text-2xl opacity-90 font-bold">{currentSong.artist}</p>
                          </div>

                          {/* Solo / Duo Options */}
                          <div className="flex items-center justify-center sm:justify-start gap-2 p-1 bg-black/20 rounded-2xl w-fit backdrop-blur-sm">
                            <button
                              onClick={() => setSingingMode('Solo')}
                              className={`px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${singingMode === 'Solo' ? 'bg-white text-black shadow-lg' : 'text-white/60 hover:text-white'}`}
                            >
                              Solo
                            </button>
                            <button
                              onClick={handleDuoSelection}
                              className={`px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${singingMode === 'Duo' ? 'bg-white text-black shadow-lg' : 'text-white/60 hover:text-white'}`}
                            >
                              Duo
                            </button>
                          </div>

                          <div className="flex flex-wrap gap-4 justify-center sm:justify-start">
                            <button onClick={() => setIsPlaying(!isPlaying)} className="px-10 py-4 bg-white text-black font-black rounded-2xl flex items-center gap-3 shadow-2xl transition-all active:scale-95 hover:scale-105">
                              {isPlaying ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
                              {isPlaying ? 'PAUSE' : 'PLAY'}
                            </button>
                            <button onClick={() => setKaraokeOpen(true)} className="px-8 py-4 bg-white/10 backdrop-blur-md rounded-2xl font-black uppercase tracking-widest text-[10px] text-white hover:bg-white/20 transition-all border border-white/10">
                              Karaoke • {singingMode}
                            </button>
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
              {currentView === 'discover' && (
                <section className="space-y-12 animate-in fade-in slide-in-from-bottom-10">
                  <div className="space-y-4">
                    <h1 className="text-5xl font-black tracking-tighter">Discover</h1>
                    <p className="text-zinc-500 font-bold">Find your next favorite track from our collection.</p>
                  </div>

                  <div className="relative group max-w-2xl">
                    <div className="absolute inset-y-0 left-6 flex items-center pointer-events-none text-zinc-500 group-focus-within:text-indigo-500 transition-colors">
                      <Search size={24} />
                    </div>
                    <input
                      type="text"
                      placeholder="Search songs, artists, or genres..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full py-6 pl-16 pr-16 rounded-[2rem] bg-white/5 border border-white/10 text-xl font-bold text-white placeholder:text-zinc-700 focus:outline-none focus:border-indigo-500/50 focus:bg-white/10 transition-all shadow-2xl"
                    />
                    {searchQuery && (
                      <button
                        onClick={() => setSearchQuery('')}
                        className="absolute inset-y-0 right-6 flex items-center text-zinc-500 hover:text-white transition-colors"
                      >
                        <X size={24} />
                      </button>
                    )}
                  </div>

                  <div className="space-y-8">
                    <div className="flex items-center justify-between">
                      <h3 className="text-2xl font-black tracking-tight uppercase">
                        {searchQuery ? `Search Results (${MOCK_SONGS.filter(s =>
                          s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          s.artist.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          s.genre.toLowerCase().includes(searchQuery.toLowerCase())
                        ).length})` : 'Popular Tracks'}
                      </h3>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 gap-8">
                      {MOCK_SONGS.filter(s =>
                        !searchQuery ||
                        s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        s.artist.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        s.genre.toLowerCase().includes(searchQuery.toLowerCase())
                      ).length > 0 ? (
                        MOCK_SONGS.filter(s =>
                          !searchQuery ||
                          s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          s.artist.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          s.genre.toLowerCase().includes(searchQuery.toLowerCase())
                        ).map(song => (
                          <SongCard
                            key={song.id}
                            song={song}
                            isLiked={likedSongIds.includes(song.id)}
                            onToggleLike={toggleLike}
                            onClick={() => playSongWithContext(song, MOCK_SONGS)}
                          />
                        ))
                      ) : (
                        <div className="col-span-full py-20 text-center opacity-40 flex flex-col items-center gap-4">
                          <Search size={48} />
                          <p className="font-black text-xl">No tracks found for "{searchQuery}"</p>
                          <button
                            onClick={() => setSearchQuery('')}
                            className="text-indigo-400 font-bold hover:underline"
                          >
                            Clear search and browse all
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </section>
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
                <div className="h-full bg-white transition-all duration-300" style={{ width: `${progress}% ` }} />
              </div>
              <span className="text-[10px] font-black text-zinc-600 w-10">{formatTime(currentSong.duration)}</span>
            </div>
          </div>
          <div className="flex items-center justify-end gap-10 w-1/4">
            <button className="text-zinc-600 hover:text-white"><ListMusic size={24} /></button>
            <div className="flex items-center gap-3">
              <Volume2 size={20} className="text-zinc-600" />
              <div className="w-24 h-1 bg-zinc-900 rounded-full overflow-hidden relative group">
                <div className="h-full bg-white" style={{ width: `${volume}% ` }} />
                <input
                  type="range" min="0" max="100" value={volume}
                  onChange={(e) => {
                    const v = parseInt(e.target.value);
                    setVolume(v);
                    // ReactPlayer automatically uses volume prop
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
    <button
      onClick={onClick}
      className={`relative w-full flex items-center gap-4 px-6 py-4 rounded-2xl transition-all duration-300 group overflow-hidden ${active ? 'bg-white/10 text-white shadow-xl shadow-purple-500/10' : 'text-zinc-500 hover:text-white hover:bg-white/5'}`}
    >
      {active && (
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-indigo-500 rounded-r-full shadow-[0_0_10px_rgba(99,102,241,0.5)]" />
      )}
      <div className={`transition-transform duration-300 ${active ? 'scale-110 text-indigo-400' : 'group-hover:scale-110'}`}>{icon}</div>
      <span className={`font-black text-sm tracking-tight transition-all ${active ? 'translate-x-1' : 'group-hover:translate-x-1'}`}>{label}</span>
    </button>
  );
};

const SongCard: React.FC<{ song: Song; isLiked: boolean; onToggleLike: (id: string, e?: React.MouseEvent) => void; onClick: () => void }> = ({ song, isLiked, onToggleLike, onClick }) => {
  return (
    <div onClick={onClick} className="group bg-[#121212] border border-white/5 p-5 rounded-[2.5rem] cursor-pointer relative shadow-lg hover:shadow-2xl hover:shadow-purple-500/10 hover:-translate-y-2 hover:border-white/10 transition-all duration-500 overflow-hidden">
      {/* Glow Effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/0 via-purple-500/0 to-pink-500/0 group-hover:from-indigo-500/5 group-hover:via-purple-500/5 group-hover:to-pink-500/5 transition-all duration-500" />

      <div className="relative overflow-hidden rounded-[1.8rem] mb-5 aspect-square shadow-xl group-hover:shadow-2xl transition-all duration-500">
        <img src={song.coverUrl} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" alt="" />
        <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors duration-500 flex items-center justify-center opacity-0 group-hover:opacity-100">
          <div className="w-16 h-16 bg-white/10 backdrop-blur-md border border-white/20 rounded-full flex items-center justify-center text-white shadow-2xl transform scale-50 group-hover:scale-100 transition-all duration-500 hover:scale-110 hover:bg-white hover:text-black">
            <Play size={28} fill="currentColor" className="ml-1" />
          </div>
        </div>
        <button
          onClick={(e) => onToggleLike(song.id, e)}
          className={`absolute top-4 right-4 p-3 rounded-full backdrop-blur-md border border-white/10 transition-all duration-300 hover:scale-110 active:scale-95 ${isLiked ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/30 border-rose-500' : 'bg-black/40 text-white/70 hover:bg-black/60 hover:text-white'}`}
        >
          <Heart size={18} fill={isLiked ? "currentColor" : "none"} />
        </button>
      </div>
      <div className="relative z-10">
        <h4 className="font-black text-lg truncate mb-1 group-hover:text-indigo-400 transition-colors">{song.title}</h4>
        <p className="text-xs text-zinc-500 font-bold truncate uppercase tracking-widest group-hover:text-zinc-400 transition-colors">{song.artist}</p>
      </div>
    </div>
  );
};

export default App;
