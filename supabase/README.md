# Supabase Setup Instructions

## Step 1: Run the Database Migration

1. Go to your Supabase project dashboard: https://app.supabase.com
2. Click on your project: `ibpqjoygrgkvqyjevkuz`
3. Navigate to **SQL Editor** in the left sidebar
4. Click **New Query**
5. Copy the entire contents of `migrations/001_initial_schema.sql`
6. Paste into the SQL Editor
7. Click **Run** button (or press Cmd/Ctrl + Enter)
8. You should see "Success. No rows returned" message

## Step 2: Enable Email Authentication

1. In your Supabase dashboard, go to **Authentication** → **Providers**
2. Make sure **Email** is enabled
3. Under **Email** settings:
   - ✅ Enable email provider
   - ✅ Confirm email: **OFF** (we're using simple auth without confirmation)
   - ✅ Secure email change: **ON** (recommended)

## Step 3: Verify Tables Were Created

1. Go to **Table Editor** in the left sidebar
2. You should see two new tables:
   - `conversations`
   - `messages`
3. Click on each table to verify the columns match the schema

## Troubleshooting

### Error: "relation already exists"
- Tables were already created. You can skip this step or drop the tables first.

### Error: "permission denied"
- Make sure you're using the SQL Editor in your Supabase dashboard, not a local client.

### RLS Policies Not Working
- Make sure RLS is enabled: Check that tables show a lock icon in Table Editor
- Verify policies exist: Go to **Authentication** → **Policies**

## Next Steps

After completing the database setup, you can proceed to set up the backend and frontend applications.
