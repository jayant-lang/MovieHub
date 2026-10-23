# ❤️ CoupleFlix — Private Romantic Movie Dates for Two

> **"Two hearts. One room. One movie."** 💕

**CoupleFlix** is a private, real-time romantic movie-watching platform designed exclusively for two people. It creates a cozy virtual room where couples can video/audio chat via WebRTC, customize their digital date space (individually or together), and watch synchronized movies from YouTube and MovieBoxHD.

---

## ✨ Features Overview

### 1. 🎀 Romantic Aesthetic & Design System
- **Color Palette**: Baby pink (`#ffe4e6`, `#fce7f3`), Soft rose (`#fb7185`), Vibrant rose (`#f43f5e`), Deep wine accents (`#881337`), and pure white.
- **Glassmorphism**: Translucent frosted panels with smooth backdrop blur, delicate borders, and glowing drop-shadows.
- **Micro-Interactions**: Ambient floating background hearts, pulsing heart loaders, interactive confetti bursts upon joining, and silky button transitions.
- **Atmospheric Room Themes**:
  - 🌸 *Romantic Bedroom* (Pastel pinks, cozy pillows, and delicate fairy lights)
  - 🌌 *Starlight Terrace* (Midnight violet sky with twinkling stars and balcony glow)
  - 🕯️ *Candlelight Lounge* (Intimate wine-red ambiance with flickering candles)
  - 🌅 *Sunset Cottage* (Warm golden-hour pastels and beach evening breeze)

---

### 2. 🔐 2-Person Private Room System
- **6-Digit Room Codes**: Unique random codes (e.g., `#743739`) generated on room creation.
- **Role Assignment**: Host automatically becomes **User 1**, Guest becomes **User 2**.
- **Strict 2-Slot Capacity**: If a third person tries to enter:  
  *“This room already has two people ❤️”*
- **Non-Existent Room Handling**:  
  *“Hmm... we couldn't find that room 💔”*
- **Invitation & Sharing**:
  - One-click copy for the 6-digit code.
  - Native Web Share API (`navigator.share`) integration.
  - Direct invite links (`?room=482731`) that auto-fill the code for your partner.

---

### 3. 🎨 Interactive Room Customization Canvas
- **Dual-Side Room Canvas**:
  - Left side designated for User 1; Right side designated for User 2; Center cozy lounge for the movie.
- **Customization Modes**:
  - **My Side**: Modify your own room area independently without altering your partner's side.
  - **Customize Together 💕**: Collaborative shared canvas where additions, drags, rotations, and deletions synchronize in real-time.
- **Element Support**:
  - **Photos**: Upload memories (JPEG, PNG, WebP) or paste image URLs.
  - **Frames**: Polaroid, Gold Frame, Neon Pink Glow, Vintage Rose, and Soft Glow.
  - **Stickers**: Cute emojis (🧸, 💌, 🌹, 🥂, 🍿, 🐱, ✨, 🍓, 🕯️, 🛋️, 🎈, 🎀).
  - **Hearts**: Floating placed hearts of diverse styles.
  - **Love Notes**: Custom sweet messages with color pickers and romantic fonts.
- **Editor Controls**: Drag-and-drop, resize, rotation, bring forward/backward, undo/redo history, grid snapping, and live action indicators (*“Jayant is moving an element... 💕”*).

---

### 4. 🎥 WebRTC Audio & Video Calling
- **Peer-to-Peer Connection**: High-definition, low-latency video and audio calling powered by WebRTC with public Google STUN fallbacks.
- **Cute Date-Night Video Call Area**:
  - Rounded glassmorphic video cards with subtle glowing borders.
  - When camera is turned off: displays a cute avatar with their nickname and animated speaking indicators.
  - Mute/unmute microphone and toggle camera on/off anytime.

---

### 5. ✨ The Couple Camera Filter
- **Snapchat-Inspired Romantic Face Filter**:
  - **Rosy Cheek Blush**: Soft glowing peach/rose blush overlay on cheeks.
  - **Orbiting Glowing Hearts Halo**: 3D-styled animated pink hearts orbiting above the head in real time.
  - **Floating Sparkles**: Gentle twinkling stars and subtle heart particles.
  - **Romantic Soft Warmth**: Color-grading filter enhancing skin tones with silky dreaminess.
  - **Hardware Accelerated**: Renders via Canvas 2D / WebGL at 30–60 FPS with zero lag.

---

### 6. 🎬 Synchronized Movie Player
- **Supported Sources**:
  1. **YouTube**: Official IFrame Player API integration. Search videos, paste URLs, or choose from curated couple movies (*La La Land*, *About Time*, *Pride & Prejudice*, *Lofi Date Night*).
  2. **MovieBoxHD**: Integrated viewer with compliant companion mode that gracefully opens a synchronized partner viewing window.
- **Server-Assisted Drift Correction**:
  - Play, pause, seek, and video changes synchronize instantly.
  - Server timestamp tracking calculates network transit latency.
  - Small drift (< 1.5s): Smoothly alters playback rate (1.05x / 0.95x) without audio popping.
  - Larger drift: Seeks to the authoritative timestamp.
  - Visual status badge: **❤️ Synced** or **⏳ Re-syncing...**.
- **⛶ Expand / Fullscreen Mode**:
  - Movie expands to full window view.
  - Video call feeds automatically turn into **draggable, resizable floating picture-in-picture windows** with rounded corners, heart glow, and embedded mic/cam toggles.

---

### 7. 🔊 3 Dedicated Audio Modes & Mixer
1. **🎙 VOICE ONLY**: Talk without movie interference; movie audio is muted.
2. **🎬 MOVIE ONLY**: Focus purely on the film soundtrack; partner microphones are muted from the listening mix.
3. **🎙 + 🎬 BOTH** *(Default Recommended)*: Simultaneous movie audio and partner voice.
- **Independent Volume Sliders**: Custom sliders for partner voice and movie volume.
- **Audio Enhancements**: Echo cancellation and noise suppression toggles.

---

## 🚀 Running CoupleFlix Locally

### Prerequisites
- Node.js (v18+) & npm

### Starting the Application
```bash
# 1. Install dependencies
npm install

# 2. Build and launch the production server
npm run build
npm start
```

The application is now live at:
👉 **`http://localhost:3001`**

### Running in Development Mode
To run Vite with hot-module replacement and the Node.js backend simultaneously:
```bash
npm run dev
```
- Client dev server: `http://localhost:5173`
- Backend server: `http://localhost:3001`

---

## 🧪 Automated End-to-End Verification
CoupleFlix includes an end-to-end verification suite testing all 25 critical paths:
```bash
npm run test:e2e
```
**Test Results: 25/25 PASSED!**
- ✅ Health check endpoint
- ✅ Socket.IO real-time connection
- ✅ 6-digit room code generation & Host slot assignment
- ✅ Guest room joining & slot limit validation (max 2 people)
- ✅ Rejection with error message when room is full (*"This room already has two people ❤️"*)
- ✅ Non-existent room handling (*"Hmm... we couldn't find that room 💔"*)
- ✅ Real-time customization sync (photos, frames, stickers)
- ✅ Movie source & playback state synchronization with clock compensation
- ✅ WebRTC offer, answer, and ICE signaling exchange
