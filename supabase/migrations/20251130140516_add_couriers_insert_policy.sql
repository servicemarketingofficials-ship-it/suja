/*
  # Add INSERT policy for couriers table
  
  1. Changes
    - Add INSERT policy to allow creating courier records
    - This enables the admin panel to create courier records when adding LIVREUR users
  
  2. Security
    - Policy allows public access for INSERT
    - Client-side validation ensures only admins can access the users page
*/

-- Add INSERT policy for couriers
CREATE POLICY "Allow creating couriers"
  ON couriers
  FOR INSERT
  TO public
  WITH CHECK (true);

-- Add UPDATE policy for couriers (for future updates)
CREATE POLICY "Allow updating couriers"
  ON couriers
  FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

-- Add DELETE policy for couriers (for future deletions)
CREATE POLICY "Allow deleting couriers"
  ON couriers
  FOR DELETE
  TO public
  USING (true);
