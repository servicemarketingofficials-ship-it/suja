/*
  # Disable Public Signups

  1. Changes
    - Disable public user signups via Supabase Auth
    - Only allow admin-created users to authenticate
  
  2. Security
    - Prevents unauthorized user registration
    - Only SUPERADMIN can create new users via edge function
*/

-- This is a configuration note. 
-- Public signups are disabled via Supabase Dashboard:
-- Authentication -> Settings -> Enable signup: OFF

-- We'll also add a policy to prevent direct inserts to users table from anon
DROP POLICY IF EXISTS "Allow anonymous to insert users" ON users;

-- Ensure only service_role can insert users (via edge function)
CREATE POLICY "Only service role can insert users"
  ON users
  FOR INSERT
  TO service_role
  WITH CHECK (true);
