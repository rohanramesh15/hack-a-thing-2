# Setup Guide - Spanish Conversation Practice

Follow these steps in order to get your application running.

## Step 1: Set Up Supabase Database (5 minutes)

1. Go to your Supabase project: https://app.supabase.com
2. Click on your project
3. Go to **SQL Editor** in the left sidebar
4. Click **New Query**
5. Open the file `supabase/migrations/001_initial_schema.sql`
6. Copy all the contents and paste into the SQL Editor
7. Click **Run** (or press Cmd/Ctrl + Enter)
8. You should see "Success. No rows returned"

### Verify Tables Were Created
1. Go to **Table Editor** in the left sidebar
2. You should see two tables:
   - `conversations`
   - `messages`

### Enable Email Authentication
1. Go to **Authentication** → **Providers**
2. Make sure **Email** is enabled
3. Under Email settings, set **Confirm email** to **OFF**

## Step 2: Install Backend Dependencies (2 minutes)

```bash
cd backend

# Create Python virtual environment
python -m venv venv

# Activate it
# On Mac/Linux:
source venv/bin/activate

# On Windows:
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt
```

## Step 3: Install Frontend Dependencies (2 minutes)

```bash
cd frontend

# Install Node packages
npm install
```

## Step 4: Start the Backend (1 minute)

```bash
cd backend

# Make sure virtual environment is activated
# (You should see (venv) in your terminal prompt)

# Run the server
python main.py
```

You should see:
```
INFO:     Uvicorn running on http://0.0.0.0:8000
```

**Keep this terminal open!** The backend needs to keep running.

## Step 5: Start the Frontend (1 minute)

Open a **new terminal window/tab** and run:

```bash
cd frontend

# Start Vite development server
npm run dev
```

You should see:
```
VITE v5.x.x ready in xxx ms
➜  Local:   http://localhost:5173/
```

## Step 6: Open the Application

1. Open your browser
2. Go to: http://localhost:5173
3. You should see the login page!

## Step 7: Test the Application

### Create an Account
1. Click "Sign up"
2. Enter an email (can be fake: test@test.com)
3. Enter a password (at least 6 characters)
4. Click "Sign Up"
5. You should be redirected to the conversation page

### Test Voice Conversation
1. Allow microphone access when prompted
2. Wait for "Connected to Spanish tutor" message
3. Press and hold the big blue button
4. Say something in English or Spanish (e.g., "Hello" or "Hola")
5. Release the button
6. The AI should respond in Spanish with voice!

### Test Tab-to-Interrupt
1. While the AI is speaking, press the Tab key
2. The AI should stop immediately

## Troubleshooting

### Backend won't start

**Error: "Module not found"**
- Make sure virtual environment is activated
- Run: `pip install -r requirements.txt`

**Error: "OPENAI_API_KEY not found"**
- Check that `backend/.env` file exists
- Verify the API key is correct

### Frontend won't start

**Error: "Cannot find module"**
- Run: `npm install` in the frontend directory

**Error: "VITE_SUPABASE_URL not defined"**
- Check that `frontend/.env` file exists
- Verify Supabase URL and keys are correct

### Microphone not working

- Click the browser's address bar and allow microphone permissions
- Try refreshing the page
- Check browser console (F12) for errors

### WebSocket not connecting

- Make sure backend is running on port 8000
- Check terminal for any backend errors
- Try refreshing the frontend page

### "Authentication failed" error

- Make sure you ran the Supabase SQL migration
- Check that email auth is enabled in Supabase dashboard
- Verify the Supabase anon key in frontend/.env is correct

## Next Steps

Once everything is working:

1. **Try different conversations**: Ask the AI tutor about topics in Spanish
2. **Test interruption**: Press Tab while AI is talking
3. **Sign out and sign back in**: Verify authentication works
4. **Check browser console**: Look for any errors or warnings

## Getting Help

If you encounter issues:

1. Check the terminal running the backend for error messages
2. Check the browser console (F12) for frontend errors
3. Review the README.md files in each directory
4. Make sure all environment variables are set correctly

## Environment Variables Reference

### Backend (.env)
```
OPENAI_API_KEY=sk-proj-xxx...
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_SERVICE_KEY=eyJh...
PORT=8000
```

### Frontend (.env)
```
VITE_BACKEND_WS_URL=ws://localhost:8000
VITE_SUPABASE_URL=https://xxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJh...
```

All of these are already configured with your credentials!
