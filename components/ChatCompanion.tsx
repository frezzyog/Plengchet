
import React, { useState, useRef, useEffect } from 'react';
import { Send, Music, Loader2 } from 'lucide-react';
import { ChatMessage, Genre, Song } from '../types';
import { getDJResponse } from '../geminiService';
import { MOCK_SONGS } from '../constants';

interface Props {
  currentGenre: Genre;
  onPlaySong: (song: Song) => void;
  theme?: 'light' | 'dark';
}

export const ChatCompanion: React.FC<Props> = ({ currentGenre, onPlaySong, theme = 'dark' }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: '1', role: 'assistant', content: "Hey! I'm your PlengChet DJ. Tell me how you're feeling or what you're up to, and I'll mix the perfect vibe for you." }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;

    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    const time = new Date().toLocaleTimeString();
    const result = await getDJResponse(input, { currentGenre, timeOfDay: time });
    
    const recs = result.recommendedSongIds.map((id: string) => MOCK_SONGS.find(s => s.id === id)).filter(Boolean) as Song[];

    setMessages(prev => [...prev, {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: result.text,
      recommendations: recs
    }]);
    setIsTyping(false);
  };

  const isDark = theme === 'dark';
  const containerClass = isDark ? 'glass-morphism border-white/10' : 'bg-white border-zinc-200 shadow-sm';
  const headerClass = isDark ? 'border-white/10' : 'border-zinc-100 bg-zinc-50/50';
  const footerClass = isDark ? 'bg-white/5 border-white/10' : 'bg-zinc-50/50 border-zinc-100';
  const inputClass = isDark ? 'bg-black/40 border-white/10 text-white' : 'bg-zinc-100 border-zinc-200 text-zinc-900';
  const messageUserClass = 'bg-indigo-600 text-white';
  const messageBotClass = isDark ? 'bg-white/10 text-zinc-200' : 'bg-zinc-100 text-zinc-800';

  return (
    <div className={`flex flex-col h-full ${containerClass} rounded-3xl overflow-hidden border shadow-2xl transition-all duration-500`}>
      <div className={`p-4 border-b ${headerClass} flex items-center gap-3`}>
        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center shadow-lg">
          <Music className="text-white" size={16} />
        </div>
        <div>
          <h3 className={`font-bold text-sm ${isDark ? 'text-white' : 'text-zinc-900'}`}>PlengChet DJ</h3>
          <p className="text-[10px] text-zinc-500 flex items-center gap-1 uppercase tracking-tighter">
            <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" /> Pulse Active
          </p>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 scroll-smooth">
        {messages.map((m) => (
          <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] p-3 rounded-2xl text-sm ${m.role === 'user' ? messageUserClass : messageBotClass}`}>
              <p>{m.content}</p>
              {m.recommendations && m.recommendations.length > 0 && (
                <div className="mt-3 grid grid-cols-1 gap-2">
                  {m.recommendations.map(song => (
                    <button 
                      key={song.id}
                      onClick={() => onPlaySong(song)}
                      className={`flex items-center gap-2 p-2 ${isDark ? 'bg-black/30 hover:bg-black/50 border-white/5' : 'bg-white hover:bg-zinc-50 border-zinc-200'} rounded-xl transition-all border text-left`}
                    >
                      <img src={song.coverUrl} className="w-8 h-8 rounded" alt="" />
                      <div className="flex-1 min-w-0">
                        <p className={`font-bold text-xs truncate ${isDark ? 'text-white' : 'text-zinc-900'}`}>{song.title}</p>
                        <p className="text-[10px] text-zinc-500 truncate">{song.artist}</p>
                      </div>
                      <Music size={12} className="text-violet-500" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
            <div className={`${isDark ? 'bg-white/10' : 'bg-zinc-100'} p-3 rounded-2xl`}>
              <Loader2 className={`animate-spin ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`} size={16} />
            </div>
          </div>
        )}
      </div>

      <form onSubmit={handleSend} className={`p-4 ${footerClass} border-t`}>
        <div className="relative">
          <input 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Tell your heart's song..."
            className={`w-full ${inputClass} rounded-2xl py-3 pl-4 pr-12 text-sm focus:outline-none focus:border-indigo-500/50 transition-all`}
          />
          <button type="submit" className="absolute right-2 top-1.5 p-2 bg-indigo-600 rounded-xl hover:bg-indigo-500 transition-all">
            <Send size={16} className="text-white" />
          </button>
        </div>
      </form>
    </div>
  );
};
