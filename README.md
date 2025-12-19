<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# PlengChet Music App 🎵

A modern, AI-powered music and karaoke application with premium UI/UX, featuring Google Gemini AI integration for intelligent music recommendations and vocal coaching.

## ✨ Features

- 🎵 **Beautiful Music Player** - Modern, glassmorphic design with smooth animations
- 🤖 **AI DJ Companion** - Get personalized music recommendations using Google Gemini AI
- 🎤 **Karaoke Studio** - Sing along with vocal coaching feedback powered by AI
- 📚 **Library Management** - Create playlists, like songs, and manage your music
- 🔐 **User Authentication** - Secure login/signup with Supabase
- 📱 **Responsive Design** - Beautiful UI that works on all devices
- 🎨 **Premium Aesthetics** - Vibrant gradients, glassmorphism, and smooth micro-animations

## 🚀 Quick Start

### Prerequisites

- **Node.js** (v16 or higher)
- **Google Gemini API Key** - Get yours at [https://aistudio.google.com/apikey](https://aistudio.google.com/apikey)

### Installation

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Set Up Environment Variables**
   
   Open the `.env` file in the root directory and add your Gemini API key:
   ```
   GEMINI_API_KEY=your_actual_api_key_here
   ```
   
   Replace `your_actual_api_key_here` with your actual Google Gemini API key.

3. **Run the Development Server**
   ```bash
   npm run dev
   ```

4. **Open in Browser**
   
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🔧 Configuration

### Google Gemini API

The app uses Google Gemini AI for:
- **Music Recommendations** - Intelligent suggestions based on mood and context
- **Vocal Coaching** - Real-time feedback on karaoke performances

To get your API key:
1. Visit [Google AI Studio](https://aistudio.google.com/apikey)
2. Sign in with your Google account
3. Create a new API key
4. Copy and paste it into your `.env` file

### Supabase Setup

The app currently uses a pre-configured Supabase instance for authentication and data storage. If you want to use your own:

1. Create a project at [Supabase](https://supabase.com)
2. Update `supabase.ts` with your project URL and anon key
3. Set up the database schema (see schema below)

**Database Schema:**
```sql
-- Users table (handled by Supabase Auth)

-- Liked Songs
CREATE TABLE liked_songs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id),
  song_id TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Playlists
CREATE TABLE playlists (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id),
  name TEXT NOT NULL,
  description TEXT,
  cover_url TEXT,
  song_ids TEXT[],
  created_at TIMESTAMP DEFAULT NOW()
);

-- Recordings
CREATE TABLE recordings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id),
  song_title TEXT NOT NULL,
  artist TEXT,
  score INTEGER,
  date TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);
```

## 🎨 Tech Stack

- **Frontend**: React 19 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS (via CDN)
- **Icons**: Lucide React
- **AI**: Google Gemini API
- **Backend**: Supabase (Auth + Database)
- **Music Player**: YouTube IFrame API

## 📁 Project Structure

```
PhengChet-main/
├── components/
│   ├── ChatCompanion.tsx    # AI DJ chat interface
│   ├── KaraokeStudio.tsx    # Karaoke recording studio
│   └── Visualizer.tsx       # Audio visualizer component
├── App.tsx                  # Main application component
├── geminiService.ts         # Google Gemini AI integration
├── supabase.ts              # Supabase client configuration
├── constants.tsx            # Mock songs and genre data
├── types.ts                 # TypeScript type definitions
├── sounds.ts                # UI sound effects
├── index.tsx                # Application entry point
├── index.css                # Global styles and animations
├── index.html               # HTML template
├── vite.config.ts           # Vite configuration
└── .env                     # Environment variables
```

## 🎵 Usage

### Login/Signup
- Create an account or log in with your email
- Username is optional during signup

### Browse Music
- **Home**: View featured songs and quick mixes
- **Discover**: Explore music by genre
- **Library**: Access your playlists and liked songs

### AI DJ Companion
- Chat with the AI DJ on the right sidebar
- Ask for recommendations based on mood, genre, or activity
- Get personalized suggestions from the song library

### Karaoke Mode
- Click the **Karaoke** button on any song
- Practice singing with real-time lyrics
- Get AI-powered vocal coaching feedback
- Recordings are saved to your profile

### Create Playlists
- Go to Library → Click "New Mix"
- Name your playlist
- Add songs from the library

## 🐛 Troubleshooting

### Dependencies Installation Issues
If you encounter errors during `npm install`:
```bash
rm -rf node_modules package-lock.json
npm install
```

### API Key Not Working
- Make sure you copied the entire API key without spaces
- Verify the key is active in [Google AI Studio](https://aistudio.google.com)
- Check that `.env` file is in the root directory

### TypeScript Errors
The lint errors you see in the IDE are normal before running `npm install`. They will be resolved after installing dependencies.

### Port Already in Use
If port 3000 is busy, you can change it in `vite.config.ts`:
```typescript
server: {
  port: 3001, // Change to any available port
  host: '0.0.0.0',
}
```

## 🚧 Known Issues

- Some TypeScript lint errors appear before dependencies are installed (this is normal)
- YouTube player requires internet connection
- Karaoke vocal analysis is simulated (not real voice recognition)

## 📝 License

This project is created with Google AI Studio and is open source.

## 🙏 Credits

- **Music Data**: Mock data with real YouTube video IDs
- **AI**: Powered by Google Gemini
- **Design**: Premium modern UI with glassmorphism
- **Icons**: Lucide React

---

**View in AI Studio**: [https://ai.studio/apps/drive/1mO_8C74qEGb8UbAwxNCqhd_e19X96-rd](https://ai.studio/apps/drive/1mO_8C74qEGb8UbAwxNCqhd_e19X96-rd)

Built with ❤️ using Google Gemini AI

