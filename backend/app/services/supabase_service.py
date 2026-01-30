"""Supabase authentication service for verifying user tokens."""

import os
from supabase import create_client, Client
from dotenv import load_dotenv

load_dotenv()

# Initialize Supabase client with service role key
supabase_url = os.getenv("SUPABASE_URL")
supabase_service_key = os.getenv("SUPABASE_SERVICE_KEY")

if not supabase_url or not supabase_service_key:
    raise ValueError("SUPABASE_URL and SUPABASE_SERVICE_KEY must be set in .env file")

supabase: Client = create_client(supabase_url, supabase_service_key)


async def verify_access_token(access_token: str) -> dict:
    """
    Verify Supabase access token and return user information.

    Args:
        access_token: JWT access token from Supabase auth

    Returns:
        dict: User information including user_id

    Raises:
        Exception: If token is invalid or verification fails
    """
    try:
        # Get user from access token
        user_response = supabase.auth.get_user(access_token)

        if not user_response or not user_response.user:
            raise Exception("Invalid access token")

        return {
            "user_id": user_response.user.id,
            "email": user_response.user.email,
        }
    except Exception as e:
        raise Exception(f"Token verification failed: {str(e)}")
