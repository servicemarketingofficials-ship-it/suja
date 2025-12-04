/*
  # Add UPDATE policy for settings table

  1. Changes
    - Add policy to allow authenticated users to update settings
    - This allows admin users to update social media links and other settings
  
  2. Security
    - Only authenticated users can update settings
    - This policy is needed for the admin panel to work correctly
*/

CREATE POLICY "Authenticated users can update settings"
  ON settings
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);
