/*
  # Add actor_role to status_logs

  1. Changes
    - Add `actor_role` column to track ADMIN vs CAISSE actions
    - Values: 'ADMIN', 'CAISSE', 'SYSTEM'
*/

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'status_logs' AND column_name = 'actor_role'
  ) THEN
    ALTER TABLE status_logs ADD COLUMN actor_role text DEFAULT 'SYSTEM';
  END IF;
END $$;
