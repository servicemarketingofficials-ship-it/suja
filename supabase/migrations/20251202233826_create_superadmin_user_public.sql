/*
  # Create SuperAdmin User Entry

  1. Changes
    - Create a SUPERADMIN user entry in public.users table
    - This allows the superadmin to be created via Supabase Auth signup
    - Email: superadmin@suja.com
  
  2. Note
    - The actual auth.users entry will be created when signing up
    - Or you can manually create it via Supabase Dashboard
*/

-- Check if superadmin email exists, if not create placeholder
INSERT INTO public.users (
  id,
  email,
  full_name,
  role,
  is_active,
  created_at,
  updated_at
) VALUES (
  gen_random_uuid(),
  'superadmin@suja.com',
  'Super Administrator',
  'SUPERADMIN',
  true,
  now(),
  now()
)
ON CONFLICT (email) DO UPDATE
SET role = 'SUPERADMIN',
    full_name = 'Super Administrator',
    is_active = true;
