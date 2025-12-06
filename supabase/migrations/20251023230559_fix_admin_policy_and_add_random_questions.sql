/*
  # Fix Admin Policy and Add Random Questions Function

  1. Changes
    - Drop and recreate admin_users RLS policy to prevent infinite recursion
    - Create get_random_questions function for test interface
    - Add user_id column to leads table for proper RLS

  2. Security
    - Admin policy now allows users to check their own admin status
    - Super admins can manage all admin users
    - Maintains all existing security measures

  3. Functions
    - get_random_questions: Fetches random questions for a test
*/

-- Add user_id to leads table if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'leads' AND column_name = 'user_id'
  ) THEN
    ALTER TABLE leads ADD COLUMN user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;
    CREATE INDEX IF NOT EXISTS idx_leads_user_id ON leads(user_id);
  END IF;
END $$;

-- Update leads RLS policies
DROP POLICY IF EXISTS "Users can read own lead" ON leads;
DROP POLICY IF EXISTS "Users can update own lead" ON leads;

CREATE POLICY "Users can read own lead"
  ON leads
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can update own lead"
  ON leads
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Fix admin_users RLS policies to prevent infinite recursion
DROP POLICY IF EXISTS "Only super admins can manage admin users" ON admin_users;

CREATE POLICY "Users can read own admin status"
  ON admin_users
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Super admins can manage admin users"
  ON admin_users
  FOR ALL
  TO authenticated
  USING (is_super_admin = true)
  WITH CHECK (is_super_admin = true);

-- Create function to get random questions for a test
CREATE OR REPLACE FUNCTION get_random_questions(
  p_test_id uuid,
  question_limit integer DEFAULT 25
)
RETURNS TABLE (
  id uuid,
  test_id uuid,
  question_text text,
  question_type text,
  module text,
  topic text,
  tags text[],
  difficulty text,
  source_url text,
  created_at timestamptz,
  answers jsonb
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    q.id,
    q.test_id,
    q.question_text,
    q.question_type,
    q.module,
    q.topic,
    q.tags,
    q.difficulty,
    q.source_url,
    q.created_at,
    COALESCE(
      (
        SELECT jsonb_agg(
          jsonb_build_object(
            'id', a.id,
            'question_id', a.question_id,
            'answer_text', a.answer_text,
            'is_correct', a.is_correct,
            'created_at', a.created_at
          )
        )
        FROM answers a
        WHERE a.question_id = q.id
      ),
      '[]'::jsonb
    ) as answers
  FROM questions q
  WHERE q.test_id = p_test_id
  ORDER BY RANDOM()
  LIMIT question_limit;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;