/*
  # Create Reservations System

  1. New Tables
    - `reservations`
      - `id` (uuid, primary key)
      - `customer_name` (text) - Name of the person making reservation
      - `customer_email` (text) - Email for confirmation
      - `customer_phone` (text) - Phone number for contact
      - `reservation_date` (date) - Date of reservation
      - `reservation_time` (time) - Time slot
      - `number_of_guests` (integer) - Party size
      - `reservation_type` (text) - 'TABLE' or 'EVENT'
      - `event_details` (text, nullable) - Details for event bookings
      - `special_requests` (text, nullable) - Dietary requirements, celebration notes
      - `status` (text) - 'PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED'
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
      - `confirmed_at` (timestamptz, nullable)
      - `confirmed_by_user_id` (uuid, nullable) - Admin who confirmed
      
  2. Security
    - Enable RLS on `reservations` table
    - Allow anonymous users to INSERT (for customer bookings)
    - Allow authenticated ADMIN/CAISSE users to SELECT, UPDATE
    
  3. Purpose
    - Store table reservations and event bookings
    - Allow customers to book directly from website
    - Give admin/staff interface to manage reservations
*/

-- Create reservations table
CREATE TABLE IF NOT EXISTS reservations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name text NOT NULL,
  customer_email text NOT NULL,
  customer_phone text NOT NULL,
  reservation_date date NOT NULL,
  reservation_time time NOT NULL,
  number_of_guests integer NOT NULL CHECK (number_of_guests > 0 AND number_of_guests <= 100),
  reservation_type text NOT NULL CHECK (reservation_type IN ('TABLE', 'EVENT')),
  event_details text,
  special_requests text,
  status text NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  confirmed_at timestamptz,
  confirmed_by_user_id uuid REFERENCES users(id)
);

-- Enable RLS
ALTER TABLE reservations ENABLE ROW LEVEL SECURITY;

-- Allow anonymous users to create reservations (customer bookings from website)
CREATE POLICY "Anyone can create reservations"
  ON reservations
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Allow authenticated users to view all reservations
CREATE POLICY "Authenticated users can view reservations"
  ON reservations
  FOR SELECT
  TO authenticated
  USING (true);

-- Allow authenticated users to update reservations (admin/caisse staff)
CREATE POLICY "Authenticated users can update reservations"
  ON reservations
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Create indexes for common queries
CREATE INDEX IF NOT EXISTS idx_reservations_date 
  ON reservations(reservation_date);

CREATE INDEX IF NOT EXISTS idx_reservations_status 
  ON reservations(status);

CREATE INDEX IF NOT EXISTS idx_reservations_type 
  ON reservations(reservation_type);

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION update_reservations_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER reservations_updated_at
  BEFORE UPDATE ON reservations
  FOR EACH ROW
  EXECUTE FUNCTION update_reservations_updated_at();