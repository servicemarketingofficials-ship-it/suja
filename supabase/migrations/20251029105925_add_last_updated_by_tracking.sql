/*
  # Add Last Updated By Tracking

  1. Changes
    - Add `last_updated_by` column to orders table
    - Values: 'ADMIN', 'CAISSE', 'SYSTEM'
    - Track which role made the last update
    
  2. Purpose
    - Enable parallel management from Admin and Caisse
    - Show who made the last change in UI
    - Audit trail for responsibility
*/

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'orders' AND column_name = 'last_updated_by'
  ) THEN
    ALTER TABLE orders ADD COLUMN last_updated_by text DEFAULT 'SYSTEM';
  END IF;
END $$;
