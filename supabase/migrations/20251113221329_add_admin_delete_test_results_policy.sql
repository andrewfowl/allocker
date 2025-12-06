/*
  # Add Admin Delete Policy for Test Results

  1. Changes
    - Add DELETE policy for test_results table (admin only)

  2. Security
    - Only admin users can delete test results
    - Public/authenticated users can still read and insert test results
*/

-- Admin policy for deleting test results
CREATE POLICY "Admins can delete test results"
  ON test_results
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.user_id = auth.uid()
    )
  );
