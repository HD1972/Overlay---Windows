# Environment Variables Setup

This project uses environment variables for configuration. The .env.local file takes precedence over .env.

## Backend Environment Variables

### Required
- OPENAI_API_KEY - Your OpenAI API key for the learning agent
- OPENAI_MODEL - OpenAI model to use (defaults to "gpt-4o" if not set)

### Optional
- SUPABASE_URL - Supabase project URL
- SUPABASE_KEY - Supabase anon key
- DEFAULT_LESSON_ID - Default lesson ID (defaults to 1)
- LAVA_BASE_URL - Lava Payments API URL
- LAVA_FORWARD_TOKEN - Lava forward token
- GOOGLE_APPLICATION_CREDENTIALS - Path to Firebase credentials
- project_id - Firebase project ID

## Frontend Environment Variables

- REACT_APP_API_URL - Backend API URL (defaults to http://localhost:5000)

## Setup

1. Copy .env.example to .env and fill in your values
2. Copy .env.local.example to .env.local for local overrides
3. .env.local will override values from .env
4. .env.local is gitignored and should not be committed

## Loading Priority

1. .env.local (highest priority, local overrides)
2. .env (default values)
3. System environment variables

The backend automatically loads both .env and .env.local on startup.
