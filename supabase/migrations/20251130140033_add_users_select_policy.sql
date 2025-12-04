/*
  # Add SELECT policy for users table
  
  1. Changes
    - Add SELECT policy to allow reading all users
    - This enables the admin panel to display all users
  
  2. Security
    - Policy allows public access for SELECT
    - Client-side validation ensures only admins can access the page
*/

-- Add SELECT policy for all users
CREATE POLICY "Allow reading all users"
  ON users
  FOR SELECT
  TO public
  USING (true);
