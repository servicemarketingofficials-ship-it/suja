/*
  # Enable Realtime for Users Table
  
  1. Changes
    - Enable realtime for the users table so admin can see updates in real-time
  
  2. Notes
    - This allows the admin users page to show live updates when users are created, updated, or deleted
*/

-- Enable realtime for users table
ALTER PUBLICATION supabase_realtime ADD TABLE users;