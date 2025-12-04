/*
  # Allow custom user IDs for Supabase Auth integration
  
  1. Changes
    - Remove default value for users.id to allow setting it from Supabase Auth
    - This enables the Edge Function to create users with matching Auth IDs
  
  2. Security
    - RLS policies remain unchanged
    - Only Edge Function with service role key can create users
*/

-- Remove default value from users.id to allow custom IDs from Supabase Auth
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'users' 
    AND column_name = 'id' 
    AND column_default IS NOT NULL
  ) THEN
    ALTER TABLE users ALTER COLUMN id DROP DEFAULT;
  END IF;
END $$;
