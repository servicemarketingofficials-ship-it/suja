/*
  # Add SUPERADMIN Role

  1. Changes
    - Modify users table role enum to include SUPERADMIN
    - SUPERADMIN has all the same permissions as ADMIN
    - Update existing constraints to support SUPERADMIN role
  
  2. Security
    - SUPERADMIN can access everything ADMIN can access
    - Existing RLS policies will allow SUPERADMIN access
*/

-- Drop the existing role check constraint if it exists
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check;

-- Add new constraint that includes SUPERADMIN
ALTER TABLE users ADD CONSTRAINT users_role_check 
  CHECK (role IN ('ADMIN', 'SUPERADMIN', 'CAISSE', 'KITCHEN', 'LIVREUR'));

-- Update the User type comment for documentation
COMMENT ON COLUMN users.role IS 'User role: SUPERADMIN (highest access), ADMIN, CAISSE, KITCHEN, or LIVREUR';
