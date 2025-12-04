/*
  # Sync Auth Users to Public Users Table
  
  1. Changes
    - Insert missing users from auth.users into public.users
    - Map email to appropriate roles based on email patterns
    - Set default values for missing fields
  
  2. Notes
    - This syncs existing auth users to the public users table
    - Ensures all auth users have corresponding entries in public.users
*/

-- Insert auth users that don't exist in public.users
INSERT INTO public.users (id, email, password_hash, full_name, role, is_active, created_at)
SELECT 
  au.id,
  au.email,
  NULL as password_hash,
  COALESCE(
    au.raw_user_meta_data->>'full_name',
    SPLIT_PART(au.email, '@', 1)
  ) as full_name,
  CASE 
    WHEN au.email LIKE '%admin%' THEN 'ADMIN'
    WHEN au.email LIKE '%kassa%' OR au.email LIKE '%caisse%' THEN 'CAISSE'
    WHEN au.email LIKE '%livreur%' THEN 'LIVREUR'
    WHEN au.email LIKE '%kitchen%' OR au.email LIKE '%cuisine%' THEN 'KITCHEN'
    ELSE 'CAISSE'
  END as role,
  true as is_active,
  au.created_at
FROM auth.users au
WHERE NOT EXISTS (
  SELECT 1 FROM public.users pu WHERE pu.id = au.id
)
ON CONFLICT (id) DO NOTHING;
