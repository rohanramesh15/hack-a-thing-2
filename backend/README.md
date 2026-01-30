# Backend - FastAPI Server

Backend server for the Spanish Language Learning app. Provides WebSocket proxy between frontend and OpenAI Realtime API.

## Setup

### 1. Create Virtual Environment

```bash
# Create virtual environment
python -m venv venv

# Activate it
# On Mac/Linux:
source venv/bin/activate
# On Windows:
venv\Scripts\activate
```

### 2. Install Dependencies

```bash
pip install -r requirements.txt
```

### 3. Configure Environment Variables

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

2. The `.env` file has already been created with your credentials

### 4. Run the Server

```bash
# Make sure virtual environment is activated
python main.py
```

Or using uvicorn directly:
```bash
uvicorn main:app --reload --port 8000
```

The server will start at `http://localhost:8000`

## Endpoints

### HTTP Endpoints

- `GET /` - Health check
- `GET /health` - Detailed health status

### WebSocket Endpoint

- `WS /ws` - Real-time voice communication

## WebSocket Protocol

### Client → Server

1. **Authentication** (first message):
```json
{
  "type": "auth",
  "access_token": "supabase_jwt_token"
}
```

2. **Audio Data**:
```json
{
  "type": "audio",
  "audio": "base64_encoded_pcm16_audio"
}
```

3. **End Audio**:
```json
{
  "type": "audio_end"
}
```

4. **Cancel Response**:
```json
{
  "type": "cancel"
}
```

### Server → Client

- `response.audio.delta` - Audio chunk from AI
- `response.audio.done` - Audio response complete
- `error` - Error occurred
- `connected` - Successfully connected

## Development

### Run with Auto-Reload

```bash
uvicorn main:app --reload --port 8000
```

### View API Docs

- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## Troubleshooting

### Import Errors

Make sure virtual environment is activated and dependencies are installed:
```bash
source venv/bin/activate  # or venv\Scripts\activate on Windows
pip install -r requirements.txt
```

### Environment Variable Errors

Check that `.env` file exists and contains all required variables:
- OPENAI_API_KEY
- SUPABASE_URL
- SUPABASE_SERVICE_KEY

### WebSocket Connection Issues

1. Check CORS settings in `main.py` - ensure frontend URL is in ALLOWED_ORIGINS
2. Verify OpenAI API key has access to GPT-4o Realtime API
3. Check Supabase service role key is correct
