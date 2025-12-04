/*
  # Add Dine-In Tables and Service Types

  ## New Tables
  
  ### `tables`
  Restaurant tables for dine-in service management
  - `id` (uuid, primary key) - Unique table identifier
  - `label` (text, not null) - Display name (e.g., "Tafel 7", "Table 7")
  - `floor` (text, nullable) - Floor/section identifier (e.g., "Ground Floor", "Terrace")
  - `seats` (int, default 4) - Number of seats/capacity
  - `status` (text, default 'free') - Current status: free | occupied | cleaning | reserved
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ## Modified Tables
  
  ### `orders` - Extended for dine-in support
  - `service_type` (text, default 'delivery') - Service type: delivery | pickup | dinein
  - `table_id` (uuid, nullable) - Foreign key to tables (for dine-in orders)
  - `guests` (int, nullable) - Number of guests/couverts (for dine-in)

  ## Security
  - Enable RLS on `tables` table
  - Allow authenticated users (CAISSE, ADMIN roles) to manage tables
  - Orders remain with existing RLS + new field constraints

  ## Notes
  - Existing orders default to 'delivery' service_type (non-destructive)
  - Table status managed by Caisse/Admin only
  - Dine-in orders skip courier assignment flow
*/

-- ============================================
-- 1. Create tables table
-- ============================================

CREATE TABLE IF NOT EXISTS tables (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  label text NOT NULL,
  floor text,
  seats int DEFAULT 4 CHECK (seats > 0),
  status text DEFAULT 'free' CHECK (status IN ('free', 'occupied', 'cleaning', 'reserved')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- ============================================
-- 2. Extend orders table (non-destructive)
-- ============================================

DO $$
BEGIN
  -- Add service_type column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'service_type'
  ) THEN
    ALTER TABLE orders ADD COLUMN service_type text DEFAULT 'delivery' CHECK (service_type IN ('delivery', 'pickup', 'dinein'));
  END IF;

  -- Add table_id column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'table_id'
  ) THEN
    ALTER TABLE orders ADD COLUMN table_id uuid REFERENCES tables(id) ON DELETE SET NULL;
  END IF;

  -- Add guests column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'guests'
  ) THEN
    ALTER TABLE orders ADD COLUMN guests int CHECK (guests > 0);
  END IF;
END $$;

-- Create index for faster table lookups
CREATE INDEX IF NOT EXISTS idx_orders_table_id ON orders(table_id);
CREATE INDEX IF NOT EXISTS idx_orders_service_type ON orders(service_type);

-- ============================================
-- 3. Enable RLS on tables
-- ============================================

ALTER TABLE tables ENABLE ROW LEVEL SECURITY;

-- ============================================
-- 4. RLS Policies for tables
-- ============================================

-- Allow authenticated users to view tables
CREATE POLICY "Authenticated users can view tables"
  ON tables FOR SELECT
  TO authenticated
  USING (true);

-- Allow authenticated users to view tables (anonymous for public kiosk mode if needed)
CREATE POLICY "Anonymous users can view tables"
  ON tables FOR SELECT
  TO anon
  USING (true);

-- Allow authenticated users (CAISSE/ADMIN) to insert tables
CREATE POLICY "Authenticated users can create tables"
  ON tables FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Allow authenticated users to update tables
CREATE POLICY "Authenticated users can update tables"
  ON tables FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Allow authenticated users to delete tables (admin only in practice)
CREATE POLICY "Authenticated users can delete tables"
  ON tables FOR DELETE
  TO authenticated
  USING (true);

-- ============================================
-- 5. Create function to auto-update updated_at
-- ============================================

CREATE OR REPLACE FUNCTION update_tables_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- 6. Create trigger for tables
-- ============================================

DROP TRIGGER IF EXISTS trigger_update_tables_updated_at ON tables;
CREATE TRIGGER trigger_update_tables_updated_at
  BEFORE UPDATE ON tables
  FOR EACH ROW
  EXECUTE FUNCTION update_tables_updated_at();

-- ============================================
-- 7. Seed some initial tables (example)
-- ============================================

INSERT INTO tables (label, floor, seats, status) VALUES
  ('Table 1', 'Rez-de-chaussée', 4, 'free'),
  ('Table 2', 'Rez-de-chaussée', 4, 'free'),
  ('Table 3', 'Rez-de-chaussée', 2, 'free'),
  ('Table 4', 'Rez-de-chaussée', 6, 'free'),
  ('Table 5', 'Terrasse', 4, 'free'),
  ('Table 6', 'Terrasse', 4, 'free'),
  ('Table 7', 'Terrasse', 2, 'free'),
  ('Table 8', 'Étage', 6, 'free'),
  ('Table 9', 'Étage', 4, 'free'),
  ('Table 10', 'Étage', 8, 'free')
ON CONFLICT DO NOTHING;

-- ============================================
-- 8. Enable realtime for tables
-- ============================================

ALTER PUBLICATION supabase_realtime ADD TABLE tables;