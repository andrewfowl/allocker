/*
  # Add Authentication Features

  1. Security Updates
    - Update leads table to work with Supabase auth
    - Add user_id column to link with auth.users
    - Update RLS policies for authenticated users
    - Add policies for user data management

  2. Enhanced Features
    - Allow users to update their profile information
    - Secure test results to authenticated users only
    - Improved data integrity with foreign key constraints
*/

-- Add user_id column to leads table to link with Supabase auth
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'leads' AND column_name = 'user_id'
  ) THEN
    ALTER TABLE leads ADD COLUMN user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;
  END IF;
END $$;

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_leads_user_id ON leads(user_id);

-- Update RLS policies for leads table
DROP POLICY IF EXISTS "Anyone can create leads" ON leads;
DROP POLICY IF EXISTS "Users can read own data" ON leads;

-- New policies for authenticated users
CREATE POLICY "Authenticated users can create leads"
  ON leads
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can read own lead data"
  ON leads
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own lead data"
  ON leads
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Update test results policies to be more secure
DROP POLICY IF EXISTS "Anyone can create test results" ON test_results;
DROP POLICY IF EXISTS "Public can read test results for leaderboard" ON test_results;

CREATE POLICY "Authenticated users can create test results"
  ON test_results
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM leads 
      WHERE leads.id = test_results.lead_id 
      AND leads.user_id = auth.uid()
    )
  );

CREATE POLICY "Public can read test results for leaderboard"
  ON test_results
  FOR SELECT
  TO public
  USING (true);

-- Function to get or create lead for authenticated user
CREATE OR REPLACE FUNCTION get_or_create_user_lead(
  user_email text,
  user_name text,
  user_company text DEFAULT ''
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  lead_id uuid;
  current_user_id uuid;
BEGIN
  -- Get current authenticated user ID
  current_user_id := auth.uid();
  
  IF current_user_id IS NULL THEN
    RAISE EXCEPTION 'User must be authenticated';
  END IF;

  -- Try to find existing lead for this user
  SELECT id INTO lead_id
  FROM leads
  WHERE user_id = current_user_id;

  -- If no lead exists, create one
  IF lead_id IS NULL THEN
    INSERT INTO leads (user_id, email, name, company)
    VALUES (current_user_id, user_email, user_name, user_company)
    RETURNING id INTO lead_id;
  ELSE
    -- Update existing lead with latest info
    UPDATE leads
    SET 
      email = user_email,
      name = user_name,
      company = COALESCE(NULLIF(user_company, ''), company)
    WHERE id = lead_id;
  END IF;

  RETURN lead_id;
END;
$$;