"""OpenAI Realtime API service for audio streaming."""

import os
import json
import asyncio
import websockets
from dotenv import load_dotenv

load_dotenv()

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
if not OPENAI_API_KEY:
    raise ValueError("OPENAI_API_KEY must be set in .env file")

OPENAI_REALTIME_URL = "wss://api.openai.com/v1/realtime?model=gpt-4o-realtime-preview-2024-12-17"

SPANISH_TUTOR_PROMPT = """You are a friendly Spanish language tutor helping someone practice conversational Spanish.

IMPORTANT INSTRUCTIONS:
1. ALWAYS speak in Spanish (audio output)
2. ALWAYS provide text output in this exact format:
   Spanish: [Your Spanish response]
   English: [English translation of your response]

For example, if you say "Hola, ¿cómo estás?", your text output should be:
Spanish: Hola, ¿cómo estás?
English: Hello, how are you?

Have natural conversations, gently correct mistakes, and provide encouraging feedback. Speak at a moderate pace and use vocabulary appropriate for beginner to intermediate learners.

When correcting errors, include the correction in your Spanish response and explain it in the English translation.

Be conversational, warm, and encouraging. Help the user feel comfortable practicing their Spanish."""


class OpenAIRealtimeConnection:
    """Manages WebSocket connection to OpenAI Realtime API."""

    def __init__(self):
        self.openai_ws = None
        self.is_connected = False

    async def connect(self):
        """Establish WebSocket connection to OpenAI."""
        headers = {
            "Authorization": f"Bearer {OPENAI_API_KEY}",
            "OpenAI-Beta": "realtime=v1"
        }

        try:
            print(f"🔄 Attempting to connect to OpenAI: {OPENAI_REALTIME_URL}")
            print(f"🔑 Using API key: {OPENAI_API_KEY[:20]}...")

            self.openai_ws = await asyncio.wait_for(
                websockets.connect(
                    OPENAI_REALTIME_URL,
                    additional_headers=headers,
                    ping_interval=20,
                    ping_timeout=10
                ),
                timeout=30.0
            )
            self.is_connected = True
            print("✅ Connected to OpenAI Realtime API")

            # Send initial session configuration
            await self.configure_session()

        except asyncio.TimeoutError:
            error_msg = "Connection to OpenAI timed out. Your API key may not have access to the Realtime API. Please check: https://platform.openai.com/docs/guides/realtime"
            print(f"❌ {error_msg}")
            raise Exception(error_msg)
        except websockets.exceptions.InvalidStatusCode as e:
            error_msg = f"Invalid status code {e.status_code}. Check if your API key is valid and has Realtime API access."
            print(f"❌ {error_msg}")
            raise Exception(error_msg)
        except Exception as e:
            print(f"❌ Failed to connect to OpenAI: {type(e).__name__}: {e}")
            import traceback
            traceback.print_exc()
            raise

    async def configure_session(self):
        """Configure the OpenAI session with Spanish tutor settings."""
        session_update = {
            "type": "session.update",
            "session": {
                "modalities": ["text", "audio"],
                "instructions": SPANISH_TUTOR_PROMPT,
                "voice": "alloy",  # Options: alloy, echo, shimmer
                "input_audio_format": "pcm16",
                "output_audio_format": "pcm16",
                "input_audio_transcription": {
                    "model": "whisper-1"
                },
                "turn_detection": None,  # Manual turn detection (tap to stop)
                "temperature": 0.8,
                "max_response_output_tokens": "inf",  # Allow full responses
            }
        }

        await self.send(session_update)
        print("✅ Session configured with Spanish tutor prompt and transcription enabled")

    async def send(self, message: dict):
        """Send message to OpenAI."""
        if self.openai_ws and self.is_connected:
            await self.openai_ws.send(json.dumps(message))

    async def receive(self):
        """Receive message from OpenAI."""
        if self.openai_ws and self.is_connected:
            try:
                message = await self.openai_ws.recv()
                return json.loads(message)
            except websockets.exceptions.ConnectionClosed:
                self.is_connected = False
                return None
        return None

    async def close(self):
        """Close the OpenAI WebSocket connection."""
        if self.openai_ws:
            await self.openai_ws.close()
            self.is_connected = False
            print("🔌 Disconnected from OpenAI")

    async def send_audio(self, audio_data: str):
        """Send audio data to OpenAI for processing."""
        message = {
            "type": "input_audio_buffer.append",
            "audio": audio_data
        }
        await self.send(message)

    async def commit_audio(self):
        """Signal that audio input is complete and trigger response."""
        # First commit the audio buffer
        commit_message = {
            "type": "input_audio_buffer.commit"
        }
        await self.send(commit_message)

        # Then create a response
        response_message = {
            "type": "response.create"
        }
        await self.send(response_message)

    async def cancel_response(self):
        """Cancel ongoing AI response (for interruptions)."""
        message = {
            "type": "response.cancel"
        }
        await self.send(message)
        print("⏹️  Cancelled AI response")
