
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
    lyrics: [
      "I got my peaches out in Georgia",
      "I get my weed from California",
      "I took my chick up to the North, yeah",
      "I get my light right from the source, yeah"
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
    lyrics: [
      "I'm a savage (yeah)",
      "Classy, bougie, ratchet (yeah)",
      "Sassy, moody, nasty (hey, hey, hey)",
      "Acting stupid, what's happening? (Woah, woah)"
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
    lyrics: [
      "Have you got colour in your cheeks?",
      "Do you ever get that fear that you can't shift the tide",
      "That sticks around like something's in your teeth?",
      "Are there some aces up your sleeve?"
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
    lyrics: [
      "Kiss me hard before you go",
      "Summertime sadness",
      "I just wanted you to know",
      "That baby, you the best"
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
    lyrics: [
      "That's the way everyday goes",
      "Every time black and white",
      "If it's all in the pink",
      "If it's all in the white"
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
    lyrics: [
      "I know I dream about her all day",
      "I think about her with my eyes closed",
      "Ashed my blunt and then I dose off",
      "Now I'm back to dreamin'"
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
    lyrics: [
      "(Instrumental Lofi vibes)",
      "Rain hitting the window pane",
      "Steam rising from the mug",
      "Peace in the quiet hours"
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
    lyrics: [
      "I've been on my own for long enough",
      "Maybe you can show me how to love, maybe",
      "I'm going through withdrawals",
      "You don't even have to do too much"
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
    lyrics: [
      "I'm still a fan even though I was salty",
      "Hate to see you with some other broad, know you happy",
      "Hate to see you happy if I'm not the one driving",
      "I'm so mature, I'm so mature"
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
