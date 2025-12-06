/*
  # Add Admin Policies for Tests Table

  1. Security Changes
    - Add INSERT policy for admin users to create tests
    - Add UPDATE policy for admin users to modify tests
    - Add DELETE policy for admin users to remove tests
    - Add SELECT policy for admin users to view all tests (including inactive ones)

  2. Notes
    - Policies check if the user exists in the admin_users table
    - Admin users can perform all operations on tests
*/

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Admins can view all tests" ON tests;
DROP POLICY IF EXISTS "Admins can create tests" ON tests;
DROP POLICY IF EXISTS "Admins can update tests" ON tests;
DROP POLICY IF EXISTS "Admins can delete tests" ON tests;

-- Policy for admins to view all tests (including inactive ones)
CREATE POLICY "Admins can view all tests"
  ON tests
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.user_id = auth.uid()
    )
  );

-- Policy for admins to create tests
CREATE POLICY "Admins can create tests"
  ON tests
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.user_id = auth.uid()
    )
  );

-- Policy for admins to update tests
CREATE POLICY "Admins can update tests"
  ON tests
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.user_id = auth.uid()
    )
  );

-- Policy for admins to delete tests
CREATE POLICY "Admins can delete tests"
  ON tests
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.user_id = auth.uid()
    )
  );
