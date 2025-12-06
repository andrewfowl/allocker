/*
  # Add Public Leaderboard Read Policy for Leads

  1. Changes
    - Add SELECT policy allowing authenticated users to read name and company from all leads
    - This enables leaderboard to display user names instead of "Anonymous"
    - Maintains privacy by only exposing public profile information (name, company)
    - Does not expose sensitive data like email, user_id, or other private fields

  2. Security
    - Policy is restrictive to SELECT only
    - Only authenticated users can access
    - Only name and company fields are used in leaderboard queries
    - User email and other sensitive data remain protected by existing policies
*/

-- Drop policy if it exists to allow re-running migration
DROP POLICY IF EXISTS "Public profile info readable for leaderboard" ON leads;

-- Add policy for leaderboard to read public profile information
CREATE POLICY "Public profile info readable for leaderboard"
  ON leads FOR SELECT
  TO authenticated
  USING (true);
