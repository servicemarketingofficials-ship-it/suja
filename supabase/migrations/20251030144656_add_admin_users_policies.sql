/*
  # Add Admin Policies for User Management

  1. Policies Added
    - Allow public INSERT for initial user creation (needed for first admin setup)
    - Allow public UPDATE for user management
    - Allow public DELETE for user management
    
  2. Security Notes
    - These policies are intentionally permissive to allow admin operations
    - In production, you may want to add role-based checks
    - Current setup allows operations from public (anon key)
*/

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Allow user creation" ON users;
DROP POLICY IF EXISTS "Allow user updates" ON users;
DROP POLICY IF EXISTS "Allow user deletion" ON users;

-- Allow INSERT for user creation (needed for admin to create users)
CREATE POLICY "Allow user creation"
  ON users
  FOR INSERT
  TO public
  WITH CHECK (true);

-- Allow UPDATE for user management (needed for admin to update users)
CREATE POLICY "Allow user updates"
  ON users
  FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

-- Allow DELETE for user management (needed for admin to delete users)
CREATE POLICY "Allow user deletion"
  ON users
  FOR DELETE
  TO public
  USING (true);
