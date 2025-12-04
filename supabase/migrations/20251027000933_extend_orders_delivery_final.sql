/*
  # Extend Orders & Delivery System - Final
  
  Adds all necessary fields and tables for the complete order management system.
*/

-- Add new columns to orders table
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'address') THEN
    ALTER TABLE orders ADD COLUMN address text;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'latitude') THEN
    ALTER TABLE orders ADD COLUMN latitude decimal(10, 8);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'longitude') THEN
    ALTER TABLE orders ADD COLUMN longitude decimal(11, 8);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'maps_url') THEN
    ALTER TABLE orders ADD COLUMN maps_url text;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'payment_status') THEN
    ALTER TABLE orders ADD COLUMN payment_status text DEFAULT 'PENDING';
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'payment_method') THEN
    ALTER TABLE orders ADD COLUMN payment_method text DEFAULT 'CASH';
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'assigned_courier_id') THEN
    ALTER TABLE orders ADD COLUMN assigned_courier_id uuid;
  END IF;
END $$;

-- Add new status constraint
ALTER TABLE orders ADD CONSTRAINT orders_status_check_new
  CHECK (status IN ('EN_ATTENTE', 'EN_PREPARATION', 'PRET_A_ENVOYER', 'EN_LIVRAISON', 'LIVRE', 'ANNULE'));

-- Add payment constraints
ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_payment_status_check;
ALTER TABLE orders ADD CONSTRAINT orders_payment_status_check
  CHECK (payment_status IN ('PENDING', 'PAID', 'REFUNDED'));

ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_payment_method_check;
ALTER TABLE orders ADD CONSTRAINT orders_payment_method_check
  CHECK (payment_method IN ('CASH', 'CARD', 'ONLINE'));

-- Create status_logs table
CREATE TABLE IF NOT EXISTS status_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid REFERENCES orders(id) ON DELETE CASCADE,
  from_status text,
  to_status text NOT NULL,
  changed_by_user_id uuid REFERENCES users(id),
  note text,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_status_logs_order ON status_logs(order_id);
CREATE INDEX IF NOT EXISTS idx_status_logs_created ON status_logs(created_at DESC);

-- Create couriers table
CREATE TABLE IF NOT EXISTS couriers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  whatsapp_number text NOT NULL,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_couriers_user ON couriers(user_id);
CREATE INDEX IF NOT EXISTS idx_couriers_active ON couriers(is_active);

-- Create deliveries table
CREATE TABLE IF NOT EXISTS deliveries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid REFERENCES orders(id) ON DELETE CASCADE,
  courier_id uuid REFERENCES couriers(id),
  assigned_at timestamptz DEFAULT now(),
  started_at timestamptz,
  delivered_at timestamptz,
  proof_photo_url text,
  amount_collected decimal(10, 2),
  notes text,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_deliveries_order ON deliveries(order_id);
CREATE INDEX IF NOT EXISTS idx_deliveries_courier ON deliveries(courier_id);

-- Create cancellations table
CREATE TABLE IF NOT EXISTS cancellations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid REFERENCES orders(id) ON DELETE CASCADE,
  cancelled_by_user_id uuid REFERENCES users(id),
  reason_category text NOT NULL,
  reason_detail text,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_cancellations_order ON cancellations(order_id);
CREATE INDEX IF NOT EXISTS idx_cancellations_created ON cancellations(created_at DESC);

-- Add whatsapp_number to users
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'whatsapp_number') THEN
    ALTER TABLE users ADD COLUMN whatsapp_number text;
  END IF;
END $$;

-- Enable RLS
ALTER TABLE status_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE couriers ENABLE ROW LEVEL SECURITY;
ALTER TABLE deliveries ENABLE ROW LEVEL SECURITY;
ALTER TABLE cancellations ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "status_logs_select_auth" ON status_logs FOR SELECT TO authenticated USING (true);
CREATE POLICY "status_logs_insert_auth" ON status_logs FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "couriers_select_auth" ON couriers FOR SELECT TO authenticated USING (true);
CREATE POLICY "couriers_select_public" ON couriers FOR SELECT TO public USING (is_active = true);
CREATE POLICY "couriers_all_auth" ON couriers FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "deliveries_select_auth" ON deliveries FOR SELECT TO authenticated USING (true);
CREATE POLICY "deliveries_all_auth" ON deliveries FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "cancellations_select_auth" ON cancellations FOR SELECT TO authenticated USING (true);
CREATE POLICY "cancellations_insert_auth" ON cancellations FOR INSERT TO authenticated WITH CHECK (true);

-- Update orders policies
DROP POLICY IF EXISTS "Authenticated users can update orders" ON orders;
CREATE POLICY "Authenticated users can update orders"
  ON orders FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);