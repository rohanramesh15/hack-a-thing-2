"""
Quick test script to verify OpenAI Realtime API access.
Run this to check if your API key has access to the Realtime API.
"""

import asyncio
import os
from dotenv import load_dotenv
import websockets
import json

load_dotenv()

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
REALTIME_URL = "wss://api.openai.com/v1/realtime?model=gpt-4o-realtime-preview-2024-12-17"


async def test_connection():
    """Test connection to OpenAI Realtime API."""
    print("=" * 60)
    print("Testing OpenAI Realtime API Connection")
    print("=" * 60)
    print()

    if not OPENAI_API_KEY:
        print("❌ ERROR: No OPENAI_API_KEY found in .env file")
        return False

    print(f"✓ API Key found: {OPENAI_API_KEY[:20]}...")
    print(f"✓ Connecting to: {REALTIME_URL}")
    print()

    headers = {
        "Authorization": f"Bearer {OPENAI_API_KEY}",
        "OpenAI-Beta": "realtime=v1"
    }

    try:
        print("⏳ Attempting connection...")
        ws = await asyncio.wait_for(
            websockets.connect(
                REALTIME_URL,
                additional_headers=headers
            ),
            timeout=10.0
        )

        print("✅ Successfully connected to OpenAI Realtime API!")
        print()

        # Wait for session.created event
        print("⏳ Waiting for session confirmation...")
        response = await ws.recv()
        data = json.loads(response)

        if data.get("type") == "session.created":
            print("✅ Session created successfully!")
            print()
            print("Session details:")
            session = data.get("session", {})
            print(f"  - Model: {session.get('model', 'N/A')}")
            print(f"  - Modalities: {session.get('modalities', [])}")
            print(f"  - Voice: {session.get('voice', 'N/A')}")
            print()
            print("=" * 60)
            print("✅ YOUR API KEY HAS REALTIME API ACCESS!")
            print("=" * 60)
            await ws.close()
            return True
        else:
            print(f"⚠️  Unexpected response type: {data.get('type')}")
            print(f"Full response: {json.dumps(data, indent=2)}")
            await ws.close()
            return False

    except asyncio.TimeoutError:
        print()
        print("=" * 60)
        print("❌ CONNECTION TIMEOUT")
        print("=" * 60)
        print()
        print("This usually means one of the following:")
        print("  1. Your API key doesn't have Realtime API access")
        print("  2. You're on a free tier (Realtime API requires paid account)")
        print("  3. Network/firewall is blocking the connection")
        print()
        print("To get Realtime API access:")
        print("  1. Ensure you have a paid OpenAI account")
        print("  2. Check: https://platform.openai.com/docs/guides/realtime")
        print("  3. Verify your usage limits: https://platform.openai.com/settings/organization/limits")
        print()
        return False

    except websockets.exceptions.InvalidStatusCode as e:
        print()
        print("=" * 60)
        print(f"❌ INVALID STATUS CODE: {e.status_code}")
        print("=" * 60)
        print()
        if e.status_code == 401:
            print("Your API key is invalid or unauthorized.")
            print("Please check your OPENAI_API_KEY in the .env file.")
        elif e.status_code == 403:
            print("Your API key doesn't have access to the Realtime API.")
            print("The Realtime API requires:")
            print("  - A paid OpenAI account")
            print("  - Beta access (may need to join waitlist)")
        elif e.status_code == 404:
            print("The model endpoint was not found.")
            print("The model name might be incorrect.")
        else:
            print(f"Unexpected status code: {e.status_code}")
        print()
        return False

    except Exception as e:
        print()
        print("=" * 60)
        print(f"❌ ERROR: {type(e).__name__}")
        print("=" * 60)
        print(f"{e}")
        print()
        return False


if __name__ == "__main__":
    result = asyncio.run(test_connection())
    exit(0 if result else 1)
