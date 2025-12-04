/*
  # Add admin notes to reservations

  1. Changes
    - Add `admin_notes` column to reservations table for internal notes
  
  2. Notes
    - This field is for admin/staff to add internal notes about the reservation
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'reservations' AND column_name = 'admin_notes'
  ) THEN
    ALTER TABLE reservations ADD COLUMN admin_notes text;
  END IF;
END $$;