/*
  # Remove Restrictive User View Policies
  
  1. Changes
    - Remove "Users can view own profile" policy that restricts authenticated users
    - Keep the broader "Allow authenticated to read all users" policy
  
  2. Reason
    - The restrictive policy prevents courier assignment from working
    - Courier assignment needs to see all LIVREUR users, not just own profile
*/

-- Remove restrictive policy for authenticated users
DROP POLICY IF EXISTS "Users can view own profile" ON users;

-- Remove restrictive update policy (we have broader one)
DROP POLICY IF EXISTS "Users can update own profile" ON users;
