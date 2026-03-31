-- =============================================
-- Employee Records Database Setup
-- Run this in your Supabase SQL Editor
-- =============================================

-- 1. Create the employees table
CREATE TABLE employees (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMPTZ DEFAULT now(),
  created_by UUID REFERENCES auth.users(id),

  -- Personal Info
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  date_of_birth DATE,
  ssn TEXT,

  -- Address
  address TEXT,
  city TEXT,
  state TEXT,
  zip TEXT,

  -- Document paths (stored in Supabase Storage)
  ssn_card_path TEXT,
  drivers_license_path TEXT,

  -- W-2 Information
  employer_ein TEXT,
  filing_status TEXT,
  wages_tips NUMERIC(12,2),
  federal_tax_withheld NUMERIC(12,2),
  social_security_wages NUMERIC(12,2),
  social_security_tax NUMERIC(12,2),
  medicare_wages NUMERIC(12,2),
  medicare_tax NUMERIC(12,2),
  state_wages NUMERIC(12,2),
  state_tax NUMERIC(12,2)
);

-- 2. Enable Row Level Security
ALTER TABLE employees ENABLE ROW LEVEL SECURITY;

-- 3. Policy: Only authenticated users can view employees
CREATE POLICY "Authenticated users can view employees"
  ON employees FOR SELECT
  TO authenticated
  USING (true);

-- 4. Policy: Only authenticated users can insert employees
CREATE POLICY "Authenticated users can insert employees"
  ON employees FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- 5. Policy: Only authenticated users can update employees
CREATE POLICY "Authenticated users can update employees"
  ON employees FOR UPDATE
  TO authenticated
  USING (true);

-- 6. Policy: Only authenticated users can delete employees
CREATE POLICY "Authenticated users can delete employees"
  ON employees FOR DELETE
  TO authenticated
  USING (true);

-- 7. Create Storage bucket for employee documents
INSERT INTO storage.buckets (id, name, public)
VALUES ('employee-documents', 'employee-documents', false);

-- 8. Storage policy: Only authenticated users can upload
CREATE POLICY "Authenticated users can upload documents"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'employee-documents');

-- 9. Storage policy: Only authenticated users can view documents
CREATE POLICY "Authenticated users can view documents"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (bucket_id = 'employee-documents');

-- 10. Storage policy: Only authenticated users can update documents
CREATE POLICY "Authenticated users can update documents"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'employee-documents');

-- 11. Storage policy: Only authenticated users can delete documents
CREATE POLICY "Authenticated users can delete documents"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'employee-documents');
