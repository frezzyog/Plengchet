
import { Song, Genre } from './types';

export const MOCK_SONGS: Song[] = [
  {
    id: 'jb-peaches',
    title: 'Peaches',
    artist: 'Justin Bieber',
    coverUrl: 'https://images.unsplash.com/photo-1493225255756-d9584f8606e9?q=80&w=800&auto=format&fit=crop',
    duration: 198,
    genre: 'Pop',
    ytId: 'tQ0yjYUFKAE',
    ytInstrumentalId: 'fO_k_E5WzGg',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    lyrics: [
      "I got my friends in the summer breeze",
      "Dancing free underneath the trees",
      "Sweet like honey, pure delight",
      "Everything just feels so right",
      "Living life in paradise",
      "Every moment, rolling dice",
      "Hearts are light and spirits high",
      "Watch the world go passing by"
    ],
    bpm: 90
  },
  {
    id: 'megan-savage',
    title: 'Savage',
    artist: 'Megan Thee Stallion',
    coverUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=800&auto=format&fit=crop',
    duration: 172,
    genre: 'Hip-Hop',
    ytId: 'ePaHG6g7uFw',
    ytInstrumentalId: 'Xp_n43p3p6s',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    lyrics: [
      "I'm feeling fierce and oh so wild",
      "Confidence running like a river for miles",
      "Step into the room with that energy",
      "Nobody gonna mess with me",
      "I'm a boss, yeah I run the show",
      "Watch me shine, watch me glow",
      "Living life on my own terms",
      "That's the lesson that you gotta learn"
    ],
    bpm: 84
  },
  {
    id: 'am-do-i',
    title: 'Do I Wanna Know?',
    artist: 'Arctic Monkeys',
    coverUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=800&auto=format&fit=crop',
    duration: 272,
    genre: 'Rock',
    ytId: 'bpOSxM0rNPM',
    ytInstrumentalId: 'E1_BOnuT3S4',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    lyrics: [
      "Do I wanna know what's on your mind?",
      "Are you thinking 'bout me all the time?",
      "Mystery dancing in the dark",
      "Playing games with every heart",
      "Questions circling round and round",
      "In this maze we both are bound",
      "Tell me now or let me go",
      "Do I really wanna know?"
    ],
    bpm: 85
  },
  {
    id: 'lana-summertimesadness',
    title: 'Summertime Sadness',
    artist: 'Lana Del Rey',
    coverUrl: 'https://images.unsplash.com/photo-1459749411177-042180ce673c?q=80&w=800&auto=format&fit=crop',
    duration: 265,
    genre: 'Cinematic',
    ytId: 'TdrL3QxjyVw',
    ytInstrumentalId: '6OEq40q-i0I',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
    lyrics: [
      "Summer days are fading fast",
      "Memories of a golden past",
      "Melancholy in the breeze",
      "Whispers through the willow trees",
      "Kiss me in the pouring rain",
      "Dancing through this bittersweet pain",
      "Summertime won't last forever",
      "Hold me close, now or never"
    ],
    bpm: 110
  },
  {
    id: 'frank-pink-white',
    title: 'Pink + White',
    artist: 'Frank Ocean',
    coverUrl: 'https://images.unsplash.com/photo-1514525253344-af63f9746779?q=80&w=800&auto=format&fit=crop',
    duration: 184,
    genre: 'R&B',
    ytId: 'uzS3WG6KryU',
    ytInstrumentalId: 'pU9k5M8PAnc',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
    lyrics: [
      "Colors blending soft and smooth",
      "Pink and white, a gentle groove",
      "Drifting through the afternoon",
      "Lost in this nostalgic tune",
      "Memories like watercolor paint",
      "In your eyes I see no complaint",
      "Simple moments, pure and true",
      "All I need is time with you"
    ],
    bpm: 80
  },
  {
    id: 'asap-lsd',
    title: 'LSD',
    artist: 'A$AP Rocky',
    coverUrl: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?q=80&w=800&auto=format&fit=crop',
    duration: 238,
    genre: 'Synthwave',
    ytId: 'yEG2VTHS9yg',
    ytInstrumentalId: 'Pz8yXmDqC4A',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3',
    lyrics: [
      "Neon lights and city dreams",
      "Nothing's ever what it seems",
      "Floating through the cosmic haze",
      "Living in a purple daze",
      "Electric colors in my mind",
      "Leave the world and all behind",
      "Trip into the unknown space",
      "Find yourself in this embrace"
    ],
    bpm: 75
  },
  {
    id: 'lofi-coffee',
    title: 'Midnight Coffee',
    artist: 'Lofi Girl',
    coverUrl: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?q=80&w=800&auto=format&fit=crop',
    duration: 145,
    genre: 'Lo-Fi',
    ytId: '5qap5aO4i9A',
    ytInstrumentalId: '5qap5aO4i9A',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3',
    lyrics: [
      "Late night coffee by my side",
      "City sleeps but I'm alive",
      "Gentle beats and mellow tones",
      "In this moment I'm not alone",
      "Study lights and cozy vibes",
      "Where my peaceful mind resides",
      "Lo-fi rhythms calm my soul",
      "Making broken pieces whole"
    ],
    bpm: 70
  },
  {
    id: 'the-weeknd-blinding',
    title: 'Blinding Lights',
    artist: 'The Weeknd',
    coverUrl: 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?q=80&w=800&auto=format&fit=crop',
    duration: 200,
    genre: 'Synthwave',
    ytId: '4NRXx6U8ABQ',
    ytInstrumentalId: 'X_8XW9jJpB0',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3',
    lyrics: [
      "Racing through the city streets tonight",
      "Chasing shadows in the neon light",
      "Heart is beating like a drum",
      "Feel the rhythm, here it comes",
      "Blinded by the glow around",
      "Lost and never to be found",
      "Electric energy so high",
      "Reaching for the midnight sky"
    ],
    bpm: 171
  },
  {
    id: 'sza-kill-bill',
    title: 'Kill Bill',
    artist: 'SZA',
    coverUrl: 'https://images.unsplash.com/photo-1526218626217-dc65a29bb444?q=80&w=800&auto=format&fit=crop',
    duration: 153,
    genre: 'R&B',
    ytId: 'MSRcC626prw',
    ytInstrumentalId: 'XlD0R9h1w-Q',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3',
    lyrics: [
      "Heartbreak turning into rage",
      "Writing lyrics on this page",
      "Love gone wrong, what can I say?",
      "Better watch out, better stay away",
      "Emotions running way too deep",
      "Promises I couldn't keep",
      "Drama like a movie scene",
      "This is what you made of me"
    ],
    bpm: 89
  }
];

export const GENRE_COLORS: Record<Genre, string> = {
  'Lo-Fi': 'from-blue-900 to-indigo-950',
  'Synthwave': 'from-fuchsia-800 to-indigo-950',
  'Rock': 'from-red-900 to-orange-950',
  'Cinematic': 'from-emerald-900 to-teal-950',
  'Pop': 'from-pink-800 to-rose-950',
  'Hip-Hop': 'from-yellow-800 to-orange-950',
  'R&B': 'from-purple-900 to-slate-950'
};
