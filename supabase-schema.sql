-- Supabase Database Schema for Writing Course Application

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Students/Users table
CREATE TABLE IF NOT EXISTS students (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  clerk_user_id TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'teacher')),
  average_score NUMERIC(3, 1),
  total_essays INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Essays table
CREATE TABLE IF NOT EXISTS essays (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  student_name TEXT NOT NULL,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted', 'reviewed')),
  submitted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  band_score NUMERIC(3, 1) CHECK (band_score >= 0 AND band_score <= 9),
  feedback TEXT,
  reviewed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_essays_student_id ON essays(student_id);
CREATE INDEX IF NOT EXISTS idx_essays_status ON essays(status);
CREATE INDEX IF NOT EXISTS idx_essays_submitted_at ON essays(submitted_at);
CREATE INDEX IF NOT EXISTS idx_students_clerk_user_id ON students(clerk_user_id);
CREATE INDEX IF NOT EXISTS idx_students_role ON students(role);

-- Row Level Security (RLS) Policies

-- Helper function to determine if current user is a teacher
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

-- Helper function to get current student's id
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

-- Enable RLS
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE essays ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Students can view own data" ON students;
DROP POLICY IF EXISTS "Students can update own data" ON students;
DROP POLICY IF EXISTS "Teachers can view all students" ON students;
DROP POLICY IF EXISTS "Students can insert self" ON students;

DROP POLICY IF EXISTS "Students can view own essays" ON essays;
DROP POLICY IF EXISTS "Students can insert own essays" ON essays;
DROP POLICY IF EXISTS "Teachers can view all essays" ON essays;
DROP POLICY IF EXISTS "Teachers can update essays" ON essays;

-- Students can view their own data
CREATE POLICY "Students can view own data"
  ON students FOR SELECT
  USING (auth.jwt() ->> 'sub' = clerk_user_id);

-- Students can update their own data
CREATE POLICY "Students can update own data"
  ON students FOR UPDATE
  USING (auth.jwt() ->> 'sub' = clerk_user_id);

-- Students can insert their own record
CREATE POLICY "Students can insert self"
  ON students FOR INSERT
  WITH CHECK (auth.jwt() ->> 'sub' = clerk_user_id);

-- Teachers can view all students
CREATE POLICY "Teachers can view all students"
  ON students FOR SELECT
  USING (is_teacher());

-- Students can view their own essays
CREATE POLICY "Students can view own essays"
  ON essays FOR SELECT
  USING (student_id = current_student_id());

-- Students can insert their own essays
CREATE POLICY "Students can insert own essays"
  ON essays FOR INSERT
  WITH CHECK (student_id = current_student_id());

-- Teachers can view all essays
CREATE POLICY "Teachers can view all essays"
  ON essays FOR SELECT
  USING (is_teacher());

-- Teachers can update essays (for reviews)
CREATE POLICY "Teachers can update essays"
  ON essays FOR UPDATE
  USING (is_teacher())
  WITH CHECK (is_teacher());

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers to automatically update updated_at
DROP TRIGGER IF EXISTS update_students_updated_at ON students;
CREATE TRIGGER update_students_updated_at
  BEFORE UPDATE ON students
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_essays_updated_at ON essays;
CREATE TRIGGER update_essays_updated_at
  BEFORE UPDATE ON essays
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Function to update student statistics when essay is reviewed
CREATE OR REPLACE FUNCTION update_student_stats()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'reviewed' AND NEW.band_score IS NOT NULL THEN
    UPDATE students
    SET
      average_score = (
        SELECT AVG(band_score)
        FROM essays
        WHERE student_id = NEW.student_id
        AND status = 'reviewed'
        AND band_score IS NOT NULL
      ),
      total_essays = (
        SELECT COUNT(*)
        FROM essays
        WHERE student_id = NEW.student_id
      )
    WHERE id = NEW.student_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update student stats
DROP TRIGGER IF EXISTS update_student_stats_trigger ON essays;
CREATE TRIGGER update_student_stats_trigger
  AFTER INSERT OR UPDATE ON essays
  FOR EACH ROW
  EXECUTE FUNCTION update_student_stats();

