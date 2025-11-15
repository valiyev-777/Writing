# Supabase Setup Guide

## Step 1: Create a Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Sign up or log in
3. Click "New Project"
4. Fill in your project details:
   - Name: `writing-course` (or your preferred name)
   - Database Password: (save this securely)
   - Region: Choose closest to you
5. Wait for the project to be created (takes ~2 minutes)

## Step 2: Get Your Supabase Credentials

1. In your Supabase project dashboard, go to **Settings** → **API**
2. Copy the following:
   - **Project URL** (under "Project URL")
   - **anon/public key** (under "Project API keys" → "anon public")

## Step 3: Set Up Environment Variables

1. Create a `.env` file in the root of your project (same level as `package.json`)
2. Add your Supabase credentials:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
VITE_CLERK_PUBLISHABLE_KEY=your-clerk-key-here
```

**Important:**

- Replace `your-project-id` with your actual Supabase project ID
- Replace `your-anon-key-here` with your actual anon key
- Never commit the `.env` file to git (it's already in `.gitignore`)

## Step 4: Run the Database Schema

1. In Supabase dashboard, go to **SQL Editor**
2. Click "New Query"
3. Copy and paste the entire contents of `supabase-schema.sql`
4. Click "Run" (or press Ctrl+Enter)
5. You should see "Success. No rows returned"

This will create:

- `students` table
- `essays` table
- Indexes for performance
- Row-Level Security (RLS) policies
- Triggers for automatic updates

## Step 5: Verify the Setup

1. In Supabase dashboard, go to **Table Editor**
2. You should see two tables: `students` and `essays`
3. Check that RLS is enabled (you'll see a lock icon)

## Step 6: Test the Connection

1. Start your dev server: `npm run dev`
2. Log in with Clerk
3. Navigate to the Student Dashboard
4. You should see your data loading from Supabase (or empty state if no data)

## Troubleshooting

### "Failed to fetch essays" error

- Check that your `.env` file has the correct credentials
- Make sure you've run the SQL schema
- Check browser console for detailed error messages

### "infinite recursion detected in policy for relation students"

Bu xatolik eski siyosatlar (policies) sababli chiqadi. Quyidagi SQL ni Supabase SQL Editor'da ishga tushiring:

```sql
-- Helper functions (idempotent)
CREATE OR REPLACE FUNCTION is_teacher()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM students
    WHERE clerk_user_id = auth.jwt() ->> 'sub'
      AND role = 'teacher'
  );
$$;

CREATE OR REPLACE FUNCTION current_student_id()
RETURNS uuid
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT id
  FROM students
  WHERE clerk_user_id = auth.jwt() ->> 'sub';
$$;

-- Drop and recreate policies to avoid recursion
DROP POLICY IF EXISTS "Students can view own data" ON students;
DROP POLICY IF EXISTS "Students can update own data" ON students;
DROP POLICY IF EXISTS "Students can insert self" ON students;
DROP POLICY IF EXISTS "Teachers can view all students" ON students;

CREATE POLICY "Students can view own data"
  ON students FOR SELECT
  USING (auth.jwt() ->> 'sub' = clerk_user_id);

CREATE POLICY "Students can update own data"
  ON students FOR UPDATE
  USING (auth.jwt() ->> 'sub' = clerk_user_id);

CREATE POLICY "Students can insert self"
  ON students FOR INSERT
  WITH CHECK (auth.jwt() ->> 'sub' = clerk_user_id);

CREATE POLICY "Teachers can view all students"
  ON students FOR SELECT
  USING (is_teacher());

DROP POLICY IF EXISTS "Students can view own essays" ON essays;
DROP POLICY IF EXISTS "Students can insert own essays" ON essays;
DROP POLICY IF EXISTS "Teachers can view all essays" ON essays;
DROP POLICY IF EXISTS "Teachers can update essays" ON essays;

CREATE POLICY "Students can view own essays"
  ON essays FOR SELECT
  USING (student_id = current_student_id());

CREATE POLICY "Students can insert own essays"
  ON essays FOR INSERT
  WITH CHECK (student_id = current_student_id());

CREATE POLICY "Teachers can view all essays"
  ON essays FOR SELECT
  USING (is_teacher());

CREATE POLICY "Teachers can update essays"
  ON essays FOR UPDATE
  USING (is_teacher())
  WITH CHECK (is_teacher());
```

### RLS Policy Issues

- Make sure you're logged in with Clerk
- Check that the `clerk_user_id` matches your Clerk user ID
- Verify RLS policies are enabled in Supabase

### Connection Issues

- Verify your Supabase project is active
- Check that your API keys are correct
- Make sure you've restarted your dev server after adding `.env` file

## Next Steps

Once connected, you can:

- Submit essays (they'll be saved to Supabase)
- View essays in the dashboard
- Teachers can review essays
- Leaderboard will show real data
