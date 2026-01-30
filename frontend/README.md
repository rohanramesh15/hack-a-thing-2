# Frontend - React Application

React frontend for the Spanish Language Learning app with real-time voice conversations.

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Variables

The `.env` file has already been created with your Supabase credentials.

If you need to recreate it:
```bash
cp .env.example .env
```

Then edit `.env` with your values:
- `VITE_BACKEND_WS_URL` - WebSocket URL for backend (default: ws://localhost:8000)
- `VITE_SUPABASE_URL` - Your Supabase project URL
- `VITE_SUPABASE_ANON_KEY` - Your Supabase anon/public key

### 3. Run Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

## Features

### Authentication
- Sign up with email and password
- Sign in to existing account
- Protected routes (redirects to login if not authenticated)

### Voice Conversation
- Press and hold the blue button to speak
- Release to send your message
- AI responds in Spanish with voice
- Press Tab key to interrupt AI mid-speech

### Conversation History
- Messages are displayed in real-time
- User messages (blue bubbles) on the right
- AI messages (gray bubbles) on the left

## Project Structure

```
src/
├── main.tsx              # Entry point
├── App.tsx               # Routes and layout
├── components/
│   ├── Auth/
│   │   ├── Login.tsx     # Login form
│   │   └── Signup.tsx    # Signup form
│   ├── VoiceButton.tsx   # Hold-to-speak button
│   ├── ConversationView.tsx  # Message display
│   └── ConversationPage.tsx  # Main conversation page
├── hooks/
│   ├── useWebSocket.ts   # WebSocket connection
│   ├── useAudioRecorder.ts  # Microphone access
│   └── useKeyboardShortcut.ts  # Tab key handler
├── contexts/
│   └── AuthContext.tsx   # Authentication state
├── lib/
│   └── supabase.ts       # Supabase client
└── types/
    └── index.ts          # TypeScript types
```

## Build for Production

```bash
npm run build
```

The built files will be in the `dist/` directory.

## Deployment

### Deploy to Vercel (Recommended)

1. Push your code to GitHub
2. Import the repository in Vercel
3. Set the root directory to `frontend`
4. Add environment variables:
   - `VITE_BACKEND_WS_URL`
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Deploy!

### Deploy to Netlify

1. Run `npm run build`
2. Drag the `dist/` folder to Netlify
3. Or connect your GitHub repo and configure:
   - Base directory: `frontend`
   - Build command: `npm run build`
   - Publish directory: `frontend/dist`
   - Environment variables (same as above)

## Troubleshooting

### Microphone not working
- Check browser permissions (allow microphone access)
- Try HTTPS (some browsers require secure context for mic access)
- Check browser console for errors

### WebSocket not connecting
- Make sure backend is running on port 8000
- Check VITE_BACKEND_WS_URL in .env
- Check browser console for connection errors

### Authentication errors
- Verify Supabase credentials in .env
- Check that email auth is enabled in Supabase dashboard
- Make sure you're using the anon key (not service_role key) in frontend
