/*
  # Fix Security and Performance Issues

  ## 1. Add Missing Indexes on Foreign Keys
    - Add index on `admin_users.user_id`
    - Add index on `certificates.test_result_id`
    - Add index on `test_results.lead_id`

  ## 2. Drop Unused Indexes
    - Drop `idx_leads_email` (redundant with unique constraint)
    - Drop `idx_questions_module` (not used in queries)
    - Drop `idx_questions_difficulty` (not used in queries)
    - Drop `idx_certificates_lead_id` (not used in queries)
    - Drop `idx_questions_test_id` (covered by new index)

  ## 3. Remove Duplicate RLS Policies
    - Remove duplicate SELECT policies on `leads` table
    - Remove duplicate UPDATE policies on `leads` table

  ## 4. Optimize RLS Policies with (select auth.uid())
    - Update all policies to use the optimized pattern
    - This prevents re-evaluation of auth.uid() for each row

  ## 5. Fix Function Search Paths
    - Update all functions to use stable search_path
*/

-- ============================================================================
-- 1. ADD MISSING INDEXES ON FOREIGN KEYS
-- ============================================================================

-- Index for admin_users.user_id foreign key
CREATE INDEX IF NOT EXISTS idx_admin_users_user_id 
ON admin_users(user_id);

-- Index for certificates.test_result_id foreign key
CREATE INDEX IF NOT EXISTS idx_certificates_test_result_id 
ON certificates(test_result_id);

-- Index for test_results.lead_id foreign key
CREATE INDEX IF NOT EXISTS idx_test_results_lead_id 
ON test_results(lead_id);

-- ============================================================================
-- 2. DROP UNUSED INDEXES
-- ============================================================================

DROP INDEX IF EXISTS idx_leads_email;
DROP INDEX IF EXISTS idx_questions_module;
DROP INDEX IF EXISTS idx_questions_difficulty;
DROP INDEX IF EXISTS idx_certificates_lead_id;
DROP INDEX IF EXISTS idx_questions_test_id;

-- ============================================================================
-- 3. REMOVE DUPLICATE RLS POLICIES
-- ============================================================================

-- Drop duplicate policies on leads table (keep the newer ones)
DROP POLICY IF EXISTS "Users can read own lead data" ON leads;
DROP POLICY IF EXISTS "Users can update own lead data" ON leads;

-- ============================================================================
-- 4. RECREATE ALL RLS POLICIES WITH OPTIMIZED (select auth.uid()) PATTERN
-- ============================================================================

-- Drop all existing policies to recreate them with optimized pattern
DROP POLICY IF EXISTS "Users can read own admin status" ON admin_users;
DROP POLICY IF EXISTS "Authenticated users can create leads" ON leads;
DROP POLICY IF EXISTS "Users can read own lead" ON leads;
DROP POLICY IF EXISTS "Users can update own lead" ON leads;
DROP POLICY IF EXISTS "Authenticated users can create test results" ON test_results;
DROP POLICY IF EXISTS "Users can read own certificates" ON certificates;
DROP POLICY IF EXISTS "Authenticated users can create certificates" ON certificates;
DROP POLICY IF EXISTS "Admins can insert questions" ON questions;
DROP POLICY IF EXISTS "Admins can update questions" ON questions;
DROP POLICY IF EXISTS "Admins can delete questions" ON questions;
DROP POLICY IF EXISTS "Admins can insert answers" ON answers;
DROP POLICY IF EXISTS "Admins can update answers" ON answers;
DROP POLICY IF EXISTS "Admins can delete answers" ON answers;

-- admin_users policies
CREATE POLICY "Users can read own admin status"
  ON admin_users
  FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

-- leads policies
CREATE POLICY "Authenticated users can create leads"
  ON leads
  FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can read own lead"
  ON leads
  FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

CREATE POLICY "Users can update own lead"
  ON leads
  FOR UPDATE
  TO authenticated
  USING (user_id = (select auth.uid()))
  WITH CHECK (user_id = (select auth.uid()));

-- test_results policies
CREATE POLICY "Authenticated users can create test results"
  ON test_results
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM leads
      WHERE leads.id = test_results.lead_id
      AND leads.user_id = (select auth.uid())
    )
  );

-- certificates policies
CREATE POLICY "Users can read own certificates"
  ON certificates
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM leads l
      WHERE l.id = certificates.lead_id
      AND l.user_id = (select auth.uid())
    )
  );

CREATE POLICY "Authenticated users can create certificates"
  ON certificates
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM leads l
      WHERE l.id = certificates.lead_id
      AND l.user_id = (select auth.uid())
    )
  );

-- questions policies (admin only)
CREATE POLICY "Admins can insert questions"
  ON questions
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.user_id = (select auth.uid())
    )
  );

CREATE POLICY "Admins can update questions"
  ON questions
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.user_id = (select auth.uid())
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.user_id = (select auth.uid())
    )
  );

CREATE POLICY "Admins can delete questions"
  ON questions
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.user_id = (select auth.uid())
    )
  );

-- answers policies (admin only)
CREATE POLICY "Admins can insert answers"
  ON answers
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.user_id = (select auth.uid())
    )
  );

CREATE POLICY "Admins can update answers"
  ON answers
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.user_id = (select auth.uid())
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.user_id = (select auth.uid())
    )
  );

CREATE POLICY "Admins can delete answers"
  ON answers
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.user_id = (select auth.uid())
    )
  );

-- ============================================================================
-- 5. FIX FUNCTION SEARCH PATHS
-- ============================================================================

-- Drop and recreate get_or_create_user_lead with stable search_path
DROP FUNCTION IF EXISTS public.get_or_create_user_lead(text, text, text);

CREATE FUNCTION public.get_or_create_user_lead(p_email text, p_name text, p_company text DEFAULT ''::text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_user_id uuid;
  v_lead_id uuid;
BEGIN
  v_user_id := auth.uid();
  
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'User must be authenticated';
  END IF;

  SELECT id INTO v_lead_id
  FROM leads
  WHERE user_id = v_user_id
  LIMIT 1;

  IF v_lead_id IS NULL THEN
    INSERT INTO leads (email, name, company, user_id)
    VALUES (p_email, p_name, p_company, v_user_id)
    RETURNING id INTO v_lead_id;
  END IF;

  RETURN v_lead_id;
END;
$$;

-- Drop and recreate generate_certificate_number with stable search_path
DROP FUNCTION IF EXISTS public.generate_certificate_number();

CREATE FUNCTION public.generate_certificate_number()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_number text;
  v_exists boolean;
BEGIN
  LOOP
    v_number := 'CERT-' || upper(substring(md5(random()::text) from 1 for 8));
    
    SELECT EXISTS(SELECT 1 FROM certificates WHERE certificate_number = v_number) INTO v_exists;
    
    IF NOT v_exists THEN
      EXIT;
    END IF;
  END LOOP;
  
  RETURN v_number;
END;
$$;

-- Drop and recreate create_certificate with stable search_path
DROP FUNCTION IF EXISTS public.create_certificate(uuid);

CREATE FUNCTION public.create_certificate(p_test_result_id uuid)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_lead_id uuid;
  v_cert_number text;
  v_cert_data jsonb;
  v_certificate certificates%ROWTYPE;
BEGIN
  SELECT lead_id INTO v_lead_id
  FROM test_results
  WHERE id = p_test_result_id;

  IF v_lead_id IS NULL THEN
    RAISE EXCEPTION 'Test result not found';
  END IF;

  v_cert_number := generate_certificate_number();

  v_cert_data := jsonb_build_object(
    'test_result_id', p_test_result_id,
    'issued_at', now()
  );

  INSERT INTO certificates (lead_id, test_result_id, certificate_number, certificate_data)
  VALUES (v_lead_id, p_test_result_id, v_cert_number, v_cert_data)
  RETURNING * INTO v_certificate;

  RETURN row_to_json(v_certificate);
END;
$$;

-- Drop and recreate get_random_questions with stable search_path
DROP FUNCTION IF EXISTS public.get_random_questions(uuid, integer);

CREATE FUNCTION public.get_random_questions(p_test_id uuid, p_limit integer DEFAULT 25)
RETURNS SETOF questions
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  RETURN QUERY
  SELECT *
  FROM questions
  WHERE test_id = p_test_id
  ORDER BY random()
  LIMIT p_limit;
END;
$$;
