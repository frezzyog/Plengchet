
import React, { useState, useEffect, useRef } from 'react';
import { Song, KaraokeState, UserVocalAnalysis } from '../types';
import { Visualizer } from './Visualizer';
import { getVocalCoachFeedback } from '../geminiService';
import { Mic, Music, Settings, Activity, Save, Play, Square, Star, Users, Heart, Share2, Copy, Check, UserPlus, Volume2, Sparkles, X, Trophy } from 'lucide-react';
import { playUISound } from '../sounds';
import { supabase } from '../supabase';

interface Props {
  song: Song | null;
  isSocialMode?: boolean;
  onClose: () => void;
  theme?: 'light' | 'dark';
  userId?: string;
}

export const KaraokeStudio: React.FC<Props> = ({ song, isSocialMode = false, onClose, theme = 'dark', userId }) => {
  const [state, setState] = useState<KaraokeState>({
    isActive: false,
    isSocial: isSocialMode,
    roomCode: undefined,
    isPartnerConnected: false,
    currentSong: song,
    recording: false,
    score: 0,
    vocalEnhancement: true,
    harmonyLevel: 50,
    pitchOffset: 0,
    tempoMultiplier: 1.0,
  });

  const [analysis, setAnalysis] = useState<UserVocalAnalysis | null>(null);
  const [lyricsIndex, setLyricsIndex] = useState(0);
  const [lineProgress, setLineProgress] = useState(0);
  const [instrumentalVolume, setInstrumentalVolume] = useState(80);

  const karaokePlayerRef = useRef<any>(null);

  useEffect(() => {
    if (window.YT && song) {
      // Destroy existing player if any
      if (karaokePlayerRef.current?.destroy) {
        karaokePlayerRef.current.destroy();
      }

      karaokePlayerRef.current = new window.YT.Player('yt-karaoke-player', {
        height: '0',
        width: '0',
        videoId: song.ytInstrumentalId,
        playerVars: {
          playsinline: 1,
          controls: 0,
          disablekb: 1,
          fs: 0,
          rel: 0,
          autoplay: 0
        },
        events: {
          onReady: (event: any) => {
            console.log('Karaoke player ready');
            event.target.setVolume(instrumentalVolume);
            // Don't autoplay, wait for user to start session
          },
          onStateChange: (event: any) => {
            console.log('Player state:', event.data);
          },
          onError: (event: any) => {
            console.error('YouTube player error:', event.data);
          }
        }
      });
    }
    return () => {
      if (karaokePlayerRef.current?.destroy) {
        karaokePlayerRef.current.destroy();
        karaokePlayerRef.current = null;
      }
    };
  }, [song]);

  // Update volume when changed
  useEffect(() => {
    if (karaokePlayerRef.current?.setVolume) {
      karaokePlayerRef.current.setVolume(instrumentalVolume);
    }
  }, [instrumentalVolume]);

  useEffect(() => {
    let interval: any;
    let progressInterval: any;
    if (state.isActive && song?.lyrics) {
      karaokePlayerRef.current?.playVideo?.();
      const lineDuration = 5000;
      interval = setInterval(() => {
        setLyricsIndex((prev) => (prev + 1) % song.lyrics!.length);
        setLineProgress(0);
        setState(prev => ({ ...prev, score: Math.min(100, prev.score + Math.random() * 5) }));
      }, lineDuration);
      progressInterval = setInterval(() => {
        setLineProgress(p => Math.min(100, p + (100 / (lineDuration / 50))));
      }, 50);
    } else {
      karaokePlayerRef.current?.pauseVideo?.();
    }
    return () => { clearInterval(interval); clearInterval(progressInterval); };
  }, [state.isActive, song]);

  const toggleSession = () => {
    if (state.isActive) {
      handleFinish();
    } else {
      playUISound('shimmer-up');
      setState(prev => ({ ...prev, isActive: true, score: 0 }));
      setLyricsIndex(0);
      setLineProgress(0);
      setAnalysis(null);
    }
  };

  const handleFinish = async () => {
    karaokePlayerRef.current?.pauseVideo?.();
    setState(prev => ({ ...prev, isActive: false, recording: false }));
    if (!song) return;

    const finalScore = Math.round(state.score);
    const mockAnalysis = {
      pitchAccuracy: Math.floor(75 + Math.random() * 20),
      tempoStability: Math.floor(80 + Math.random() * 15),
      expressionLevel: Math.floor(70 + Math.random() * 25),
      vocalRange: 'Standard Duo Mix',
      coachFeedback: ''
    };

    const feedback = await getVocalCoachFeedback(mockAnalysis, song.title);
    setAnalysis({ ...mockAnalysis, coachFeedback: feedback });

    // Cloud Sync
    if (userId) {
      await supabase.from('recordings').insert({
        user_id: userId,
        song_title: song.title,
        artist: song.artist,
        score: finalScore,
        duration: song.duration,
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })
      });
    }

    playUISound('shimmer-up');
  };

  if (!song) return null;

  const currentLyric = song.lyrics[lyricsIndex];
  const isDark = theme === 'dark';

  const renderLyrics = (text: string, progress: number) => {
    const chars = text.split('');
    const total = chars.length;
    return (
      <div className="flex flex-wrap justify-center gap-x-1 gap-y-6 text-3xl md:text-5xl lg:text-7xl font-black tracking-tighter leading-tight">
        {chars.map((char, i) => {
          const charProgressThreshold = (i / total) * 100;
          const isHit = progress >= charProgressThreshold;
          return (<span key={i} className={`transition-all duration-300 ${isHit ? 'text-indigo-400 scale-110' : 'text-zinc-800 opacity-20'}`}>{char === ' ' ? '\u00A0' : char}</span>);
        })}
      </div>
    );
  };

  return (
    <div className={`absolute inset-0 z-50 ${isDark ? 'bg-black' : 'bg-white'} flex flex-col p-4 md:p-8 animate-in fade-in slide-in-from-bottom-10 duration-700 backdrop-blur-3xl overflow-y-auto scrollbar-hide`}>
      <div id="yt-karaoke-player" className="absolute -top-[1000px] pointer-events-none opacity-0"></div>
      <div className="max-w-7xl mx-auto w-full flex flex-col gap-6 relative z-10 min-h-full">
        <div className={`sticky top-0 z-50 flex justify-between items-center ${isDark ? 'bg-zinc-900/80 border-white/5' : 'bg-zinc-100/80 border-zinc-200'} p-5 rounded-[2.5rem] border backdrop-blur-xl shadow-2xl`}>
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white"><Mic size={20} /></div>
            <h1 className="text-xl font-black uppercase truncate max-w-[200px]">{song.title}</h1>
          </div>
          <button onClick={onClose} className="p-2.5 bg-red-500/10 text-red-500 rounded-full transition-all hover:bg-red-500 hover:text-white"><X size={18} /></button>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center py-10 min-h-[500px]">
          {!state.isActive && !analysis ? (
            <button onClick={toggleSession} className="w-48 h-48 md:w-64 md:h-64 bg-white rounded-full shadow-2xl flex flex-col items-center justify-center group hover:scale-110 transition-all active:scale-95">
              <Play fill="black" size={48} />
              <span className="text-black font-black tracking-widest mt-4">START SESSION</span>
            </button>
          ) : state.isActive ? (
            <div className="w-full text-center space-y-12">
              <div className="px-4">{renderLyrics(currentLyric, lineProgress)}</div>
              <div className="w-full max-w-xl mx-auto h-1.5 bg-zinc-900 rounded-full overflow-hidden">
                <div className="h-full bg-indigo-500 transition-all duration-1000 ease-linear shadow-[0_0_15px_#6366f1]" style={{ width: `${lineProgress}%` }} />
              </div>
              <div className="max-w-xl mx-auto w-full"><Visualizer isActive={state.isActive} color="#6366f1" /></div>

              {/* Volume Control */}
              <div className="flex items-center justify-center gap-4 max-w-md mx-auto">
                <Volume2 size={20} className="text-indigo-400" />
                <div className="flex-1 h-2 bg-zinc-900 rounded-full overflow-hidden relative group">
                  <div className="h-full bg-indigo-500" style={{ width: `${instrumentalVolume}%` }} />
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={instrumentalVolume}
                    onChange={(e) => setInstrumentalVolume(parseInt(e.target.value))}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                </div>
                <span className="text-xs font-bold text-indigo-400 w-10">{instrumentalVolume}%</span>
              </div>

              <button onClick={toggleSession} className="px-10 py-4 bg-red-600 text-white font-black rounded-2xl uppercase tracking-widest text-[10px] shadow-xl hover:bg-red-500 transition-all">Finish & Save</button>
            </div>
          ) : analysis ? (
            <div className="w-full max-w-2xl text-center space-y-10 animate-in zoom-in py-10">
              <div className="relative inline-block">
                <Trophy size={80} className="mx-auto text-yellow-500 drop-shadow-2xl" />
                <div className="absolute inset-0 animate-ping opacity-20 bg-yellow-500 rounded-full" />
              </div>
              <h2 className="text-4xl md:text-5xl font-black tracking-tighter">SCORE: {Math.round(state.score)}%</h2>
              <div className="p-8 bg-indigo-500/10 rounded-[2.5rem] border border-indigo-500/20 shadow-inner">
                <p className="text-xl italic font-bold text-indigo-300">"{analysis.coachFeedback}"</p>
              </div>
              <div className="flex gap-4 justify-center">
                <button onClick={toggleSession} className="px-10 py-5 bg-white text-black font-black rounded-2xl uppercase tracking-widest text-[10px] shadow-2xl transition-all hover:scale-105">Sing Again</button>
                <button onClick={onClose} className="px-10 py-5 bg-white/5 border border-white/10 text-white font-black rounded-2xl uppercase tracking-widest text-[10px] hover:bg-white/10 transition-all">Close Studio</button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};
