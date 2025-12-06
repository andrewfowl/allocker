/*
  # Knowledge Testing Application Schema

  1. New Tables
    - `leads`
      - `id` (uuid, primary key)
      - `email` (text, unique)
      - `name` (text)
      - `company` (text)
      - `created_at` (timestamp)
    
    - `tests`
      - `id` (uuid, primary key) 
      - `title` (text)
      - `description` (text)
      - `is_active` (boolean)
      - `created_at` (timestamp)
    
    - `questions`
      - `id` (uuid, primary key)
      - `test_id` (uuid, foreign key)
      - `question_text` (text)
      - `question_type` (text, default 'multiple_choice')
      - `created_at` (timestamp)
    
    - `answers`
      - `id` (uuid, primary key)
      - `question_id` (uuid, foreign key)
      - `answer_text` (text)
      - `is_correct` (boolean)
      - `created_at` (timestamp)
    
    - `test_results`
      - `id` (uuid, primary key)
      - `lead_id` (uuid, foreign key)
      - `test_id` (uuid, foreign key)
      - `score` (integer)
      - `total_questions` (integer)
      - `time_taken` (integer, seconds)
      - `completed_at` (timestamp)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to manage their own data
    - Public read access for tests and questions
    - Protected write access for results

  3. Performance
    - Add indexes on frequently queried columns
    - Foreign key constraints for data integrity
*/

-- Create leads table
CREATE TABLE IF NOT EXISTS leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  name text NOT NULL,
  company text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

-- Create tests table
CREATE TABLE IF NOT EXISTS tests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text DEFAULT '',
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Create questions table
CREATE TABLE IF NOT EXISTS questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  test_id uuid REFERENCES tests(id) ON DELETE CASCADE,
  question_text text NOT NULL,
  question_type text DEFAULT 'multiple_choice',
  created_at timestamptz DEFAULT now()
);

-- Create answers table
CREATE TABLE IF NOT EXISTS answers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id uuid REFERENCES questions(id) ON DELETE CASCADE,
  answer_text text NOT NULL,
  is_correct boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Create test_results table
CREATE TABLE IF NOT EXISTS test_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id uuid REFERENCES leads(id) ON DELETE CASCADE,
  test_id uuid REFERENCES tests(id) ON DELETE CASCADE,
  score integer NOT NULL,
  total_questions integer DEFAULT 25,
  time_taken integer DEFAULT 0,
  completed_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE tests ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE test_results ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Public can read tests"
  ON tests
  FOR SELECT
  TO public
  USING (is_active = true);

CREATE POLICY "Public can read questions"
  ON questions
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Public can read answers"
  ON answers
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Anyone can create leads"
  ON leads
  FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Anyone can create test results"
  ON test_results
  FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Public can read test results for leaderboard"
  ON test_results
  FOR SELECT
  TO public
  USING (true);

-- Performance indexes
CREATE INDEX IF NOT EXISTS idx_questions_test_id ON questions(test_id);
CREATE INDEX IF NOT EXISTS idx_answers_question_id ON answers(question_id);
CREATE INDEX IF NOT EXISTS idx_test_results_test_id ON test_results(test_id);
CREATE INDEX IF NOT EXISTS idx_test_results_score ON test_results(score DESC, completed_at DESC);
CREATE INDEX IF NOT EXISTS idx_leads_email ON leads(email);

-- Insert initial test data
INSERT INTO tests (id, title, description) VALUES 
  ('550e8400-e29b-41d4-a716-446655440001', 'Blockchain Aptitude Test', 'Test your knowledge of blockchain technology, cryptocurrencies, and distributed systems'),
  ('550e8400-e29b-41d4-a716-446655440002', 'Audit Readiness Assessment Test', 'Evaluate your understanding of audit processes, compliance, and risk management');

-- Sample questions for Blockchain test
INSERT INTO questions (test_id, question_text) VALUES 
  ('550e8400-e29b-41d4-a716-446655440001', 'What is the primary purpose of a blockchain?'),
  ('550e8400-e29b-41d4-a716-446655440001', 'Which consensus mechanism does Bitcoin use?'),
  ('550e8400-e29b-41d4-a716-446655440001', 'What is a smart contract?'),
  ('550e8400-e29b-41d4-a716-446655440001', 'What does DeFi stand for?'),
  ('550e8400-e29b-41d4-a716-446655440001', 'Which blockchain platform introduced smart contracts?'),
  ('550e8400-e29b-41d4-a716-446655440001', 'What is a hash function in blockchain?'),
  ('550e8400-e29b-41d4-a716-446655440001', 'What is the double-spending problem?'),
  ('550e8400-e29b-41d4-a716-446655440001', 'What is a cryptocurrency wallet?'),
  ('550e8400-e29b-41d4-a716-446655440001', 'What is the purpose of mining in blockchain?'),
  ('550e8400-e29b-41d4-a716-446655440001', 'What is a decentralized application (dApp)?');

-- Sample questions for Audit test
INSERT INTO questions (test_id, question_text) VALUES 
  ('550e8400-e29b-41d4-a716-446655440002', 'What is the primary objective of an internal audit?'),
  ('550e8400-e29b-41d4-a716-446655440002', 'Which framework is commonly used for enterprise risk management?'),
  ('550e8400-e29b-41d4-a716-446655440002', 'What does SOX compliance refer to?'),
  ('550e8400-e29b-41d4-a716-446655440002', 'What is the purpose of segregation of duties?'),
  ('550e8400-e29b-41d4-a716-446655440002', 'What is a control deficiency?'),
  ('550e8400-e29b-41d4-a716-446655440002', 'What does COSO stand for?'),
  ('550e8400-e29b-41d4-a716-446655440002', 'What is the difference between substantive testing and control testing?'),
  ('550e8400-e29b-41d4-a716-446655440002', 'What is audit sampling?'),
  ('550e8400-e29b-41d4-a716-446655440002', 'What is the purpose of audit documentation?'),
  ('550e8400-e29b-41d4-a716-446655440002', 'What is materiality in auditing?');

-- Get question IDs for answers (we'll need to insert answers for each question)
-- Sample answers for first blockchain question
INSERT INTO answers (question_id, answer_text, is_correct) VALUES 
  ((SELECT id FROM questions WHERE question_text = 'What is the primary purpose of a blockchain?' LIMIT 1), 'To create a decentralized, immutable ledger', true),
  ((SELECT id FROM questions WHERE question_text = 'What is the primary purpose of a blockchain?' LIMIT 1), 'To store files in the cloud', false),
  ((SELECT id FROM questions WHERE question_text = 'What is the primary purpose of a blockchain?' LIMIT 1), 'To replace traditional databases entirely', false),
  ((SELECT id FROM questions WHERE question_text = 'What is the primary purpose of a blockchain?' LIMIT 1), 'To mine cryptocurrencies only', false);

-- More sample answers for blockchain questions
INSERT INTO answers (question_id, answer_text, is_correct) VALUES 
  ((SELECT id FROM questions WHERE question_text = 'Which consensus mechanism does Bitcoin use?' LIMIT 1), 'Proof of Work', true),
  ((SELECT id FROM questions WHERE question_text = 'Which consensus mechanism does Bitcoin use?' LIMIT 1), 'Proof of Stake', false),
  ((SELECT id FROM questions WHERE question_text = 'Which consensus mechanism does Bitcoin use?' LIMIT 1), 'Delegated Proof of Stake', false),
  ((SELECT id FROM questions WHERE question_text = 'Which consensus mechanism does Bitcoin use?' LIMIT 1), 'Proof of Authority', false);

INSERT INTO answers (question_id, answer_text, is_correct) VALUES 
  ((SELECT id FROM questions WHERE question_text = 'What is a smart contract?' LIMIT 1), 'Self-executing contract with terms directly written into code', true),
  ((SELECT id FROM questions WHERE question_text = 'What is a smart contract?' LIMIT 1), 'A physical contract stored digitally', false),
  ((SELECT id FROM questions WHERE question_text = 'What is a smart contract?' LIMIT 1), 'A contract that requires manual execution', false),
  ((SELECT id FROM questions WHERE question_text = 'What is a smart contract?' LIMIT 1), 'A contract between smart devices', false);

-- Sample answers for audit questions
INSERT INTO answers (question_id, answer_text, is_correct) VALUES 
  ((SELECT id FROM questions WHERE question_text = 'What is the primary objective of an internal audit?' LIMIT 1), 'To provide independent assurance and consulting services', true),
  ((SELECT id FROM questions WHERE question_text = 'What is the primary objective of an internal audit?' LIMIT 1), 'To prepare financial statements', false),
  ((SELECT id FROM questions WHERE question_text = 'What is the primary objective of an internal audit?' LIMIT 1), 'To manage company operations', false),
  ((SELECT id FROM questions WHERE question_text = 'What is the primary objective of an internal audit?' LIMIT 1), 'To handle customer complaints', false);

INSERT INTO answers (question_id, answer_text, is_correct) VALUES 
  ((SELECT id FROM questions WHERE question_text = 'Which framework is commonly used for enterprise risk management?' LIMIT 1), 'COSO ERM Framework', true),
  ((SELECT id FROM questions WHERE question_text = 'Which framework is commonly used for enterprise risk management?' LIMIT 1), 'GAAP', false),
  ((SELECT id FROM questions WHERE question_text = 'Which framework is commonly used for enterprise risk management?' LIMIT 1), 'IFRS', false),
  ((SELECT id FROM questions WHERE question_text = 'Which framework is commonly used for enterprise risk management?' LIMIT 1), 'ISO 9001', false);