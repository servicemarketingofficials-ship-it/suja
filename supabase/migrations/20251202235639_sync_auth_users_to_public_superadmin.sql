/*
  # Sync Auth Users to Public Users with SUPERADMIN Support

  1. Changes
    - Create a trigger function that syncs auth.users to public.users
    - When a user is created with email 'superadmin@suja.com', set role to SUPERADMIN
    - For other users, set default role to CAISSE
    - Handle both INSERT and UPDATE on auth.users
  
  2. Security
    - Automatically assigns correct role based on email
    - Keeps public.users in sync with auth.users
*/

-- Drop existing trigger and function if they exist
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user();

-- Create the trigger function
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  user_role text;
BEGIN
  -- Determine role based on email
  IF NEW.email = 'superadmin@suja.com' THEN
    user_role := 'SUPERADMIN';
  ELSE
    -- Check if user already exists in public.users
    SELECT role INTO user_role
    FROM public.users
    WHERE email = NEW.email;
    
    -- If not found, default to CAISSE
    IF user_role IS NULL THEN
      user_role := 'CAISSE';
    END IF;
  END IF;

  -- Insert or update public.users
  INSERT INTO public.users (
    id,
    email,
    full_name,
    role,
    is_active,
    created_at,
    updated_at
  ) VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
    user_role,
    true,
    NOW(),
    NOW()
  )
  ON CONFLICT (id) DO UPDATE
  SET
    email = EXCLUDED.email,
    full_name = COALESCE(NEW.raw_user_meta_data->>'full_name', EXCLUDED.full_name),
    updated_at = NOW();

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create the trigger on auth.users
CREATE TRIGGER on_auth_user_created
  AFTER INSERT OR UPDATE ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Update existing superadmin@suja.com entry if it exists in public.users
UPDATE public.users
SET role = 'SUPERADMIN', is_active = true
WHERE email = 'superadmin@suja.com';
