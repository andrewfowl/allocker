/*
  # Fix get_random_questions Function to Return Answers

  1. Changes
    - Replace get_random_questions function to return answers as jsonb
    - Function now properly aggregates answers for each question

  2. Security
    - Maintains SECURITY DEFINER for RLS bypass
    - Only returns data from questions and answers tables
*/

-- Drop the old function
DROP FUNCTION IF EXISTS get_random_questions(uuid, integer);

-- Create function to get random questions with answers for a test
CREATE OR REPLACE FUNCTION get_random_questions(
  p_test_id uuid,
  p_limit integer DEFAULT 25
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
  LIMIT p_limit;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;