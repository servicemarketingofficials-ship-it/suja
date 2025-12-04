/*
  # Create Trigger to Auto-Sync Auth Users
  
  1. Changes
    - Create trigger function to automatically sync new auth users to public.users
    - Trigger fires when a new user is created in auth.users
    - Automatically creates corresponding entry in public.users
  
  2. Notes
    - Ensures all future auth users are automatically added to public.users
    - Prevents sync issues between auth and public tables
*/

-- Create function to handle new auth user creation
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (
    id, 
    email, 
    password_hash, 
    full_name, 
    role, 
    is_active,
    created_at
  )
  VALUES (
    NEW.id,
    NEW.email,
    NULL,
    COALESCE(
      NEW.raw_user_meta_data->>'full_name',
      SPLIT_PART(NEW.email, '@', 1)
    ),
    COALESCE(
      NEW.raw_user_meta_data->>'role',
      'CAISSE'
    ),
    true,
    NEW.created_at
  )
  ON CONFLICT (id) DO UPDATE
  SET
    email = EXCLUDED.email,
    full_name = COALESCE(
      NEW.raw_user_meta_data->>'full_name',
      public.users.full_name
    ),
    updated_at = NOW();
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop trigger if exists
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- Create trigger
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_auth_user();
