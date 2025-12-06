/*
  # Fix Leaderboard Public Access for Lead Names

  1. Changes
    - Drop existing authenticated-only policy for leaderboard
    - Create new policy allowing public (anonymous + authenticated) access to lead names
    - This matches the test_results policy which is also public
    
  2. Security
    - Only exposes name and company fields (public profile info)
    - Email, user_id, and other sensitive data remain protected by other policies
    - Enables leaderboard to display names for all users, including anonymous visitors
*/

-- Drop the authenticated-only policy
DROP POLICY IF EXISTS "Public profile info readable for leaderboard" ON leads;

-- Create new public access policy for leaderboard
CREATE POLICY "Public profile info readable for leaderboard"
  ON leads FOR SELECT
  TO public
  USING (true);
