/*
  # Fix Status Logs RLS for Anonymous Access

  1. Changes
    - Drop existing restrictive policies for status_logs
    - Create new permissive policies that allow public access
    - Allows INSERT and SELECT for public users
    - This aligns with the custom authentication approach used in the app

  2. Security Notes
    - Custom authentication happens at the application level
    - RLS is relaxed to allow the app to function with anonymous Supabase client
*/

-- Drop existing restrictive policies
DROP POLICY IF EXISTS "status_logs_insert_auth" ON status_logs;
DROP POLICY IF EXISTS "status_logs_select_auth" ON status_logs;

-- Create new permissive policies for public access
CREATE POLICY "Public can insert status logs"
  ON status_logs
  FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Public can view status logs"
  ON status_logs
  FOR SELECT
  TO public
  USING (true);
