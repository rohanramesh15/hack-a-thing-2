# Spanish Conversation Practice 🇪🇸

A full-stack web application for practicing Spanish conversation with an AI tutor powered by OpenAI's GPT-4o Realtime API.

## Features

- 🎤 **Voice Conversations**: Speak naturally with an AI Spanish tutor
- 🗣️ **Real-time Audio**: Low-latency voice responses using WebSocket
- ⏹️ **Tap to Interrupt**: Press Tab key to stop AI mid-sentence
- 👤 **User Authentication**: Secure signup/login with Supabase
- 💾 **Conversation History**: All conversations are saved and can be reviewed
- 🎯 **Spanish-focused**: AI tutor speaks Spanish and provides gentle corrections

## Tech Stack

**Frontend:**
- React + TypeScript
- Vite
- TailwindCSS
- Supabase client (auth & database)
- Web Audio API

**Backend:**
- FastAPI (Python)
- WebSocket proxy to OpenAI
- Supabase (authentication verification)

**Database & Auth:**
- Supabase (PostgreSQL + Auth)
- Row-level security

**AI:**
- OpenAI GPT-4o Realtime API

## Quick Start

### Prerequisites

- Python 3.8+
- Node.js 18+
- Supabase account
- OpenAI API key with GPT-4o access

### 1. Set Up Supabase Database

1. Go to your Supabase project: https://app.supabase.com
2. Navigate to **SQL Editor**
3. Run the migration from `supabase/migrations/001_initial_schema.sql`
4. Verify tables were created in **Table Editor**

See `supabase/README.md` for detailed instructions.

### 2. Set Up Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Environment variables are already configured in .env

# Run the server
python main.py
```

Backend will run on `http://localhost:8000`

See `backend/README.md` for more details.

### 3. Set Up Frontend

```bash
cd frontend

# Install dependencies
npm install

# Environment variables are already configured in .env

# Run development server
npm run dev
```

Frontend will run on `http://localhost:5173`

See `frontend/README.md` for more details.

## How to Use

1. **Sign Up**: Create an account with email and password
2. **Connect**: The app automatically connects to the AI tutor
3. **Speak**: Press and hold the blue button, then speak in Spanish or English
4. **Listen**: The AI tutor responds in Spanish with voice
5. **Interrupt**: Press the Tab key anytime to stop the AI
6. **Continue**: Keep practicing! All conversations are saved automatically

## Project Structure

```
hack-a-thing-2/
├── frontend/           # React application
│   ├── src/
│   │   ├── components/ # UI components
│   │   ├── hooks/      # Custom React hooks
│   │   ├── contexts/   # React contexts
│   │   └── lib/        # Utilities (Supabase client)
│   └── README.md
│
├── backend/            # FastAPI server
│   ├── app/
│   │   ├── services/   # Business logic
│   │   ├── websocket.py # WebSocket handler
│   │   └── models/     # Data models
│   ├── main.py         # FastAPI app
│   └── README.md
│
├── supabase/           # Database migrations
│   ├── migrations/
│   └── README.md
│
└── README.md           # This file
```

## Architecture

```
Frontend (React)
       ↓
   WebSocket
       ↓
Backend (FastAPI) ← Verifies auth with Supabase
       ↓
   WebSocket
       ↓
OpenAI Realtime API (GPT-4o)
```

**Authentication Flow:**
1. User signs in via Supabase (frontend)
2. Frontend receives access token
3. Frontend sends token to backend via WebSocket
4. Backend verifies token with Supabase
5. Backend establishes connection to OpenAI

**Voice Flow:**
1. User speaks → Frontend captures audio → Send to backend
2. Backend forwards to OpenAI
3. OpenAI generates Spanish response → Sends audio to backend
4. Backend forwards to frontend → Plays through speakers

## Configuration

### Backend (.env)
- `OPENAI_API_KEY` - Your OpenAI API key
- `SUPABASE_URL` - Supabase project URL
- `SUPABASE_SERVICE_KEY` - Supabase service role key
- `PORT` - Server port (default: 8000)

### Frontend (.env)
- `VITE_BACKEND_WS_URL` - Backend WebSocket URL
- `VITE_SUPABASE_URL` - Supabase project URL
- `VITE_SUPABASE_ANON_KEY` - Supabase anon/public key

## Deployment

See individual README files in `frontend/` and `backend/` for deployment instructions.

**Recommended:**
- Frontend: Vercel or Netlify
- Backend: Railway.app or Render.com
- Database: Supabase (already cloud-hosted)

## Troubleshooting

### Microphone not working
- Allow microphone permissions in browser
- Use HTTPS in production (required for mic access)

### WebSocket connection fails
- Check backend is running on port 8000
- Verify CORS settings in backend
- Check firewall/network settings

### Authentication errors
- Verify Supabase credentials are correct
- Check email auth is enabled in Supabase dashboard
- Ensure frontend uses anon key (not service_role key)

### OpenAI errors
- Verify API key has access to GPT-4o Realtime API
- Check API key billing and usage limits
- Review backend logs for detailed error messages

## Security Notes

- ⚠️ **Never commit `.env` files** (they're in .gitignore)
- ✅ OpenAI API key is only in backend (never exposed to client)
- ✅ Supabase Row Level Security (RLS) protects user data
- ✅ Passwords are hashed by Supabase Auth

## Future Enhancements

- Conversation history sidebar
- Vocabulary tracking and flashcards
- Pronunciation scoring
- Multiple difficulty levels
- Grammar explanations on request
- Mobile app (React Native)

## License

MIT

## Support

For issues or questions, please create an issue in the GitHub repository.
