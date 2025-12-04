/*
  # Make password_hash Nullable in Users Table
  
  1. Changes
    - Make password_hash column nullable since we use Supabase Auth
    - Users are authenticated via auth.users, not via password_hash in public.users
  
  2. Notes
    - This allows creating users via edge function without password_hash
    - Authentication is handled by Supabase Auth
*/

-- Make password_hash nullable
ALTER TABLE users ALTER COLUMN password_hash DROP NOT NULL;
