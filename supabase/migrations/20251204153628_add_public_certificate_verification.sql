/*
  # Add Public Certificate Verification

  1. Changes
    - Add public read policy for certificates table
    - Allows anyone (including anonymous users) to verify certificates by certificate number
  
  2. Security
    - Read-only access for public users
    - Does not expose sensitive user data
    - Certificate verification is a public service feature
*/

-- Add public read policy for certificate verification
CREATE POLICY "Anyone can verify certificates"
  ON certificates
  FOR SELECT
  TO public
  USING (true);
