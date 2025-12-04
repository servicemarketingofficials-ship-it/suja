/*
  # Fix Users Table RLS for Anonymous Access
  
  1. Changes
    - Drop existing public read policy
    - Create new policy specifically for anon role
    - Ensure courier assignment modal can read LIVREUR users
  
  2. Security
    - Only SELECT is allowed for anon
    - All users remain readable for courier assignment
*/

-- Drop the old policy if it exists
DROP POLICY IF EXISTS "Allow reading all users" ON users;

-- Create new policy for anonymous role to read all users
CREATE POLICY "Allow anon to read all users"
  ON users
  FOR SELECT
  TO anon
  USING (true);

-- Also ensure authenticated users can read all users
CREATE POLICY "Allow authenticated to read all users"
  ON users
  FOR SELECT
  TO authenticated
  USING (true);
