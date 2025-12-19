# 🎤 PlengChet Karaoke - Music Playback Guide

## ✅ Karaoke Music Features - FIXED!

I've improved the karaoke music playback system! Here's what was fixed:

### **Fixes Applied:**
1. ✅ **Better YouTube Player Initialization** - Properly destroys and recreates player
2. ✅ **Volume Control** - Added visual volume slider (0-100%)
3. ✅ **Error Handling** - Logs player errors to console
4. ✅ **Dynamic Volume Updates** - Volume changes apply in real-time
5. ✅ **Console Logging** - Debug messages to help troubleshoot

---

## 🎵 How Karaoke Music Works

### **Music Source**
- **Instrumental Tracks from YouTube** - Each song has a karaoke/instrumental version
- **No Upload Needed** - Songs stream directly from YouTube
- **High Quality** - Professional karaoke tracks

### **Song Library**
Every song in the app has TWO YouTube IDs:
1. **`ytId`** - Full song with vocals (for normal listening)
2. **`ytInstrumentalId`** - Instrumental/karaoke version (for singing)

Example:
- "Peaches" by Justin Bieber
  - Normal: `tQ0yjYUFKAE`
  - Karaoke: `fO_k_E5WzGg`

---

## 🎤 How to Use Karaoke Mode

### **Step 1: Open Karaoke**
1. Login to the app
2. Go to any song
3. Click the **"KARAOKE"** button

### **Step 2: Start Singing**
1. Click the big **"START SESSION"** button
2. The instrumental music will start playing automatically
3. Lyrics will appear on screen with animated highlighting

### **Step 3: Adjust Volume**
- Use the **volume slider** (with speaker icon) during the session
- Ranges from 0% (mute) to 100% (full volume)
- Changes apply instantly

### **Step 4: Finish**
- Click **"Finish & Save"** when done
- Get your AI vocal coaching feedback
- See your performance score

---

## 🔧 Troubleshooting Karaoke Audio

### **Problem: No Sound in Karaoke**

**Possible Causes:**

1. **Volume is at 0%**
   - Solution: Use the volume slider to increase to 50-100%

2. **Browser Audio Blocked**
   - Solution: Check browser address bar for 🔊 icon, allow audio

3. **YouTube Video Blocked**
   - Solution: Check console (F12) for error messages
   - Some regions/networks block YouTube

4. **Player Not Ready**
   - Solution: Wait 2-3 seconds after opening karaoke before starting
   - The YouTube player needs time to initialize

5. **Browser Tab Muted**
   - Solution: Right-click the browser tab → Unmute Tab

6. **System Volume Muted**
   - Solution: Check your computer's volume mixer

---

## 🛠️ Debug Mode

### **How to Check Console**
1. Press **F12** (or **Ctrl+Shift+I**)
2. Click **"Console"** tab
3. Look for messages:
   - ✅ `"Karaoke player ready"` - Player initialized successfully
   - 🔵 `"Player state: X"` - Shows playback state
   - ❌ Error messages - Shows what went wrong

### **Player States:**
- `-1` = Unstarted
- `0` = Ended
- `1` = Playing ✅
- `2` = Paused
- `3` = Buffering
- `5` = Video cued

---

## 📝 Technical Details

### **YouTube IFrame API**
- The app uses YouTube's IFrame Player API
- Creates a hidden player element for karaoke audio
- Synchronizes lyrics with music playback

### **Player Configuration:**
```typescript
{
  height: '0',      // Hidden player
  width: '0',       // Hidden player
  videoId: song.ytInstrumentalId,  // Karaoke track
  playerVars: {
    playsinline: 1,  // Mobile compatibility
    controls: 0,     // Hide YouTube controls
    autoplay: 0      // Don't autoplay on load
  }
}
```

### **Volume Range:**
- **80%** (default) - Good balance
- **100%** - Maximum volume
- **50%** - Quieter, good for practice
- **0%** - Muted (but lyrics still work)

---

## 🎯 What's Included

### **All Songs Have Karaoke Versions:**
1. ✅ Peaches - Justin Bieber
2. ✅ Savage - Megan Thee Stallion
3. ✅ Do I Wanna Know? - Arctic Monkeys
4. ✅ Summertime Sadness - Lana Del Rey
5. ✅ Pink + White - Frank Ocean
6. ✅ LSD - A$AP Rocky
7. ✅ Midnight Coffee - Lofi Girl (Instrumental)
8. ✅ Blinding Lights - The Weeknd
9. ✅ Kill Bill - SZA

---

## ✨ Features

- 🎵 **Auto-synced Lyrics** - Word-by-word highlighting
- 🎤 **AI Vocal Feedback** - Get coaching after singing
- 📊 **Performance Score** - Real-time scoring
- 🎨 **Audio Visualizer** - Beautiful waveform animation
- 🔊 **Volume Control** - Adjust music during singing
- 💾 **Cloud Save** - Recordings saved to your profile

---

## 🎉 Tips for Best Experience

1. **Use Headphones** - Better sound quality and less echo
2. **Good Internet** - Streams from YouTube, needs stable connection
3. **Wait 2-3 Seconds** - Let player load before starting
4. **Adjust Volume First** - Find comfortable music level
5. **Check Console** - Use F12 to debug if issues occur

---

## 🚨 Quick Fixes

| Problem | Solution |
|---------|----------|
| No sound | Increase volume slider to 50%+ |
| Choppy audio | Check internet connection |
| Player error | Refresh page (F5) |
| Black screen | Clear cache, hard refresh (Ctrl+Shift+R) |
| Lyrics not moving | Try a different song |

---

**Status**: ✅ **Karaoke Music System FIXED**

The instrumental music should now play when you start a karaoke session!

- Volume control slider added ✅
- Better player initialization ✅
- Error logging enabled ✅
- Real-time volume updates ✅

**Try it now!**
1. Open karaoke on any song
2. Click "START SESSION"
3. Use the volume slider to adjust music
4. Sing along! 🎤

---

*If you still don't hear music, open the console (F12) and check for error messages. Share those messages for further debugging.*
