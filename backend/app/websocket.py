"""WebSocket handler for proxying audio between client and OpenAI."""

import json
import asyncio
from fastapi import WebSocket, WebSocketDisconnect
from app.services.supabase_service import verify_access_token
from app.services.openai_service import OpenAIRealtimeConnection


async def handle_websocket(websocket: WebSocket):
    """
    Handle WebSocket connection from client.

    Flow:
    1. Accept client connection
    2. Receive and verify Supabase access token
    3. Connect to OpenAI Realtime API
    4. Proxy audio bidirectionally between client and OpenAI
    """
    await websocket.accept()
    print("🔌 Client connected")

    openai_connection = None
    user_info = None

    try:
        # Step 1: Receive authentication token from client
        auth_message = await websocket.receive_text()
        auth_data = json.loads(auth_message)

        if auth_data.get("type") != "auth":
            await websocket.send_text(json.dumps({
                "type": "error",
                "message": "First message must be authentication"
            }))
            await websocket.close()
            return

        access_token = auth_data.get("access_token")
        if not access_token:
            await websocket.send_text(json.dumps({
                "type": "error",
                "message": "No access token provided"
            }))
            await websocket.close()
            return

        # Step 2: Verify token with Supabase
        try:
            user_info = await verify_access_token(access_token)
            print(f"✅ User authenticated: {user_info['email']}")
        except Exception as e:
            await websocket.send_text(json.dumps({
                "type": "error",
                "message": f"Authentication failed: {str(e)}"
            }))
            await websocket.close()
            return

        # Step 3: Connect to OpenAI
        try:
            openai_connection = OpenAIRealtimeConnection()
            await openai_connection.connect()
        except Exception as e:
            error_msg = str(e) if str(e) else "Failed to connect to OpenAI (unknown error)"
            full_error = f"Failed to connect to OpenAI: {error_msg}"
            print(f"❌ {full_error}")
            print(f"Exception type: {type(e).__name__}")
            print(f"Exception details: {repr(e)}")
            await websocket.send_text(json.dumps({
                "type": "error",
                "message": full_error
            }))
            await websocket.close()
            return

        # Send success message to client
        await websocket.send_text(json.dumps({
            "type": "connected",
            "message": "Connected to Spanish tutor"
        }))

        # Step 4: Set up bidirectional proxying
        client_to_openai_task = asyncio.create_task(
            proxy_client_to_openai(websocket, openai_connection)
        )
        openai_to_client_task = asyncio.create_task(
            proxy_openai_to_client(websocket, openai_connection)
        )

        # Wait for either task to complete (will happen on disconnect)
        await asyncio.gather(
            client_to_openai_task,
            openai_to_client_task,
            return_exceptions=True
        )

    except WebSocketDisconnect:
        print("🔌 Client disconnected")
    except Exception as e:
        print(f"❌ WebSocket error: {e}")
        try:
            await websocket.send_text(json.dumps({
                "type": "error",
                "message": str(e)
            }))
        except:
            pass
    finally:
        # Cleanup
        if openai_connection:
            await openai_connection.close()
        print("🧹 Connection cleaned up")


async def proxy_client_to_openai(websocket: WebSocket, openai_connection: OpenAIRealtimeConnection):
    """
    Forward messages from client to OpenAI.

    Handles:
    - Audio data
    - Control messages (cancel, etc.)
    """
    try:
        while openai_connection.is_connected:
            # Receive message from client
            message = await websocket.receive_text()
            data = json.loads(message)

            message_type = data.get("type")

            if message_type == "audio":
                # Forward audio data to OpenAI
                audio_data = data.get("audio")
                if audio_data:
                    await openai_connection.send_audio(audio_data)
                    print(f"📤 Sent {len(audio_data)} bytes of audio to OpenAI")

            elif message_type == "audio_end":
                # Signal end of audio input
                print("🎤 Audio recording ended, committing buffer...")
                await openai_connection.commit_audio()
                print("✅ Audio buffer committed, response requested")

            elif message_type == "cancel":
                # Cancel ongoing AI response
                await openai_connection.cancel_response()

            elif message_type == "ping":
                # Respond to ping
                await websocket.send_text(json.dumps({"type": "pong"}))

            else:
                print(f"⚠️  Unknown message type from client: {message_type}")

    except WebSocketDisconnect:
        print("Client disconnected during proxy")
    except Exception as e:
        print(f"Error in client->OpenAI proxy: {e}")


async def proxy_openai_to_client(websocket: WebSocket, openai_connection: OpenAIRealtimeConnection):
    """
    Forward messages from OpenAI to client.

    Handles:
    - Audio responses
    - Transcriptions
    - Events (errors, completion, etc.)
    """
    try:
        while openai_connection.is_connected:
            # Receive message from OpenAI
            openai_message = await openai_connection.receive()

            if openai_message is None:
                # Connection closed
                break

            message_type = openai_message.get("type")

            # Forward relevant messages to client
            if message_type in [
                "response.audio.delta",  # Audio chunk
                "response.audio.done",   # Audio complete
                "response.text.delta",   # Text chunk
                "response.text.done",    # Text complete
                "conversation.item.created",  # New conversation item
                "error",  # Error occurred
                "input_audio_buffer.speech_started",  # User started speaking
                "input_audio_buffer.speech_stopped",  # User stopped speaking
                "conversation.item.input_audio_transcription.completed",  # User audio transcription
                "response.audio_transcript.delta",  # AI response transcription (streaming)
                "response.audio_transcript.done",  # AI response transcription complete
            ]:
                # Log important events
                if message_type == "error":
                    error_details = openai_message.get("error", {})
                    error_msg = error_details.get("message", "Unknown error")
                    print(f"❌ OpenAI error: {error_msg}")

                    # Check for specific errors
                    if "buffer too small" in error_msg.lower():
                        print("⚠️  Recording was too short. User needs to speak for at least 100ms (~1 second)")

                elif message_type == "conversation.item.input_audio_transcription.completed":
                    transcript = openai_message.get("transcript", "")
                    print(f"📝 User said: {transcript}")

                elif message_type == "response.audio_transcript.done":
                    transcript = openai_message.get("transcript", "")
                    print(f"🤖 AI said (audio): {transcript}")

                elif message_type == "response.text.done":
                    text = openai_message.get("text", "")
                    print(f"📝 AI text output: {text}")

                await websocket.send_text(json.dumps(openai_message))

            # Log important events for debugging
            elif message_type == "response.created":
                print("🎬 OpenAI started generating response")
            elif message_type == "response.output_item.added":
                print("📝 OpenAI added output item")
            elif message_type == "input_audio_buffer.committed":
                print("✅ OpenAI confirmed audio buffer committed")
            elif message_type not in ["session.created", "session.updated"]:
                print(f"📨 OpenAI event: {message_type}")

    except WebSocketDisconnect:
        print("Client disconnected during proxy")
    except Exception as e:
        print(f"Error in OpenAI->client proxy: {e}")
