-- CREATE SUPERADMIN USER IN SUPABASE AUTH
--
-- IMPORTANT: Run this SQL in your Supabase SQL Editor
-- This will create the superadmin user in auth.users
--
-- Credentials:
-- Email: superadmin@suja.com
-- Password: SuperAdmin2024!

-- First, create the auth user
-- Note: You need to run this in Supabase SQL Editor with proper permissions

-- Option 1: Use Supabase Dashboard (RECOMMENDED)
-- 1. Go to Authentication > Users
-- 2. Click "Add user" > "Create new user"
-- 3. Email: superadmin@suja.com
-- 4. Password: SuperAdmin2024!
-- 5. Check "Auto Confirm User"
-- 6. Click "Create user"

-- Option 2: Use this SQL (if you have admin API access)
-- This requires the service role key and admin privileges

-- Update the existing public.users entry with the correct auth.users ID
-- After creating the user in Supabase Dashboard, run this to sync:

-- UPDATE public.users
-- SET id = (SELECT id FROM auth.users WHERE email = 'superadmin@suja.com')
-- WHERE email = 'superadmin@suja.com';
