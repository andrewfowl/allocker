/*
  # Add Admin Features and Certificate System

  1. New Tables
    - `admin_users` - Admin user management
    - `certificates` - Certificate generation tracking
    - Enhanced questions table with new fields

  2. Security
    - Enable RLS on new tables
    - Add admin-only policies
    - Certificate access policies

  3. Functions
    - Bulk question import function
    - Certificate generation tracking
*/

-- Add admin users table
CREATE TABLE IF NOT EXISTS admin_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  email text UNIQUE NOT NULL,
  is_super_admin boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Only super admins can manage admin users"
  ON admin_users
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users au 
      WHERE au.user_id = auth.uid() AND au.is_super_admin = true
    )
  );

-- Add certificates table
CREATE TABLE IF NOT EXISTS certificates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id uuid REFERENCES leads(id) ON DELETE CASCADE,
  test_result_id uuid REFERENCES test_results(id) ON DELETE CASCADE,
  certificate_number text UNIQUE NOT NULL,
  issued_at timestamptz DEFAULT now(),
  certificate_data jsonb DEFAULT '{}'::jsonb
);

ALTER TABLE certificates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own certificates"
  ON certificates
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM leads l 
      WHERE l.id = certificates.lead_id AND l.user_id = auth.uid()
    )
  );

CREATE POLICY "Authenticated users can create certificates"
  ON certificates
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM leads l 
      WHERE l.id = certificates.lead_id AND l.user_id = auth.uid()
    )
  );

-- Enhance questions table with new fields
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'questions' AND column_name = 'module'
  ) THEN
    ALTER TABLE questions ADD COLUMN module text DEFAULT '';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'questions' AND column_name = 'topic'
  ) THEN
    ALTER TABLE questions ADD COLUMN topic text DEFAULT '';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'questions' AND column_name = 'tags'
  ) THEN
    ALTER TABLE questions ADD COLUMN tags text[] DEFAULT '{}';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'questions' AND column_name = 'difficulty'
  ) THEN
    ALTER TABLE questions ADD COLUMN difficulty text DEFAULT 'medium';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'questions' AND column_name = 'source_url'
  ) THEN
    ALTER TABLE questions ADD COLUMN source_url text DEFAULT '';
  END IF;
END $$;

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_questions_module ON questions(module);
CREATE INDEX IF NOT EXISTS idx_questions_topic ON questions(topic);
CREATE INDEX IF NOT EXISTS idx_questions_difficulty ON questions(difficulty);
CREATE INDEX IF NOT EXISTS idx_certificates_lead_id ON certificates(lead_id);
CREATE INDEX IF NOT EXISTS idx_certificates_number ON certificates(certificate_number);

-- Function to generate certificate number
CREATE OR REPLACE FUNCTION generate_certificate_number()
RETURNS text AS $$
DECLARE
  cert_number text;
BEGIN
  cert_number := 'CERT-' || EXTRACT(YEAR FROM NOW()) || '-' || 
                 LPAD(EXTRACT(DOY FROM NOW())::text, 3, '0') || '-' ||
                 LPAD((RANDOM() * 9999)::int::text, 4, '0');
  RETURN cert_number;
END;
$$ LANGUAGE plpgsql;

-- Function to create certificate
CREATE OR REPLACE FUNCTION create_certificate(
  p_lead_id uuid,
  p_test_result_id uuid
)
RETURNS uuid AS $$
DECLARE
  cert_id uuid;
  cert_number text;
BEGIN
  -- Generate unique certificate number
  LOOP
    cert_number := generate_certificate_number();
    EXIT WHEN NOT EXISTS (SELECT 1 FROM certificates WHERE certificate_number = cert_number);
  END LOOP;

  -- Insert certificate
  INSERT INTO certificates (lead_id, test_result_id, certificate_number)
  VALUES (p_lead_id, p_test_result_id, cert_number)
  RETURNING id INTO cert_id;

  RETURN cert_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;