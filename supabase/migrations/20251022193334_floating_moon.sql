/*
  # Update tests to only include Blockchain test

  1. Changes
    - Remove Audit Readiness Assessment test
    - Keep only Blockchain Aptitude Test
    - Update test description for clarity

  2. Security
    - Maintains existing RLS policies
*/

-- Remove the Audit test if it exists
DELETE FROM tests WHERE id = '550e8400-e29b-41d4-a716-446655440002';

-- Update the Blockchain test to ensure it exists and has proper details
INSERT INTO tests (id, title, description, is_active) 
VALUES (
  '550e8400-e29b-41d4-a716-446655440001',
  'Blockchain Aptitude Test',
  'Test your knowledge of blockchain technology, cryptocurrencies, smart contracts, and decentralized systems. This comprehensive assessment covers fundamental concepts to advanced topics.',
  true
) ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  is_active = EXCLUDED.is_active;