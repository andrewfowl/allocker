/*
  # Add User Answers Table

  ## Summary
  Creates a table to store individual user answers for each test attempt, enabling
  review of wrong answers with support links after test completion.

  ## 1. New Tables
    - `user_answers`
      - `id` (uuid, primary key)
      - `test_result_id` (uuid, foreign key to test_results)
      - `question_id` (uuid, foreign key to questions)
      - `answer_id` (uuid, foreign key to answers)
      - `is_correct` (boolean) - denormalized for quick lookup
      - `created_at` (timestamptz)

  ## 2. Security
    - Enable RLS on `user_answers` table
    - Users can only read their own answers
    - Users can insert answers for their own test results

  ## 3. Performance
    - Add index on test_result_id for fast retrieval
    - Add foreign key constraints for data integrity
*/

-- Create user_answers table
CREATE TABLE IF NOT EXISTS user_answers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  test_result_id uuid NOT NULL REFERENCES test_results(id) ON DELETE CASCADE,
  question_id uuid NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  answer_id uuid NOT NULL REFERENCES answers(id) ON DELETE CASCADE,
  is_correct boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE user_answers ENABLE ROW LEVEL SECURITY;

-- Add index for fast retrieval by test result
CREATE INDEX IF NOT EXISTS idx_user_answers_test_result_id ON user_answers(test_result_id);

-- RLS Policies: Users can read their own answers
CREATE POLICY "Users can read own answers"
  ON user_answers
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM test_results tr
      JOIN leads l ON l.id = tr.lead_id
      WHERE tr.id = user_answers.test_result_id
      AND l.user_id = (select auth.uid())
    )
  );

-- RLS Policies: Users can insert answers for their own test results
CREATE POLICY "Users can insert own answers"
  ON user_answers
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM test_results tr
      JOIN leads l ON l.id = tr.lead_id
      WHERE tr.id = user_answers.test_result_id
      AND l.user_id = (select auth.uid())
    )
  );