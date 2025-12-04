/*
  # Enable Realtime for Couriers and Users Tables

  1. Changes
    - Enable realtime replication for 'couriers' table
    - Enable realtime replication for 'users' table
    
  2. Purpose
    - Allow real-time subscriptions to table changes
    - Enable automatic updates in admin and caisse courier pages
    - Support live updates when users or couriers are created/modified
    
  3. Security
    - Realtime respects existing RLS policies
    - Only data accessible via RLS will be broadcasted
*/

-- Enable realtime for couriers table
ALTER PUBLICATION supabase_realtime ADD TABLE couriers;

-- Enable realtime for users table  
ALTER PUBLICATION supabase_realtime ADD TABLE users;
