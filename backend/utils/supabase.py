import os
from dotenv import load_dotenv
from typing import Optional
from supabase import create_client, Client

# Load .env and .env.local (local overrides)
load_dotenv()
load_dotenv('.env.local', override=True)

url: Optional[str] = os.environ.get("SUPABASE_URL")
key: Optional[str] = os.environ.get("SUPABASE_KEY")

# Only create Supabase client if both URL and key are provided
supabase: Optional[Client] = None
if url and key:
    try:
        supabase = create_client(url, key)
    except Exception as e:
        print(f"Warning: Failed to create Supabase client: {e}")
        supabase = None
else:
    print("Warning: Supabase credentials not provided. Supabase features will be disabled.")
