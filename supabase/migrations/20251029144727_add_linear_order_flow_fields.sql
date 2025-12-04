/*
  # Linear Order Flow - Timestamp & Cancellation Fields

  1. New Columns Added to `orders` table
    - `started_at` (timestamptz): When order moves to EN_PREPARATION
    - `ready_at` (timestamptz): When order moves to PRET_A_ENVOYER
    - `sent_to_courier_at` (timestamptz): When order moves to EN_LIVRAISON
    - `delivered_at` (timestamptz): When order moves to LIVREE
    - `cancelled_at` (timestamptz): When order is cancelled
    - `cancelled_by` (text): Role who cancelled (ADMIN/CAISSE/KITCHEN/LIVREUR)
    - `cancel_reason` (text): Required reason for cancellation
    - `proof_photo_url` (text): Delivery proof photo
    - `amount_collected` (boolean): Whether COD payment was collected
    - `lead_time_minutes` (integer): Computed total delivery time
    - `version` (integer): For optimistic locking

  2. Indexes
    - Composite index on (status, updated_at) for efficient filtering
    - Index on assigned_courier_id for courier availability queries
    - Index on cancelled_at for reporting

  3. Security
    - Maintain existing RLS policies
*/

-- Add new timestamp and tracking columns
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'started_at'
  ) THEN
    ALTER TABLE orders ADD COLUMN started_at timestamptz;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'ready_at'
  ) THEN
    ALTER TABLE orders ADD COLUMN ready_at timestamptz;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'sent_to_courier_at'
  ) THEN
    ALTER TABLE orders ADD COLUMN sent_to_courier_at timestamptz;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'delivered_at'
  ) THEN
    ALTER TABLE orders ADD COLUMN delivered_at timestamptz;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'cancelled_at'
  ) THEN
    ALTER TABLE orders ADD COLUMN cancelled_at timestamptz;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'cancelled_by'
  ) THEN
    ALTER TABLE orders ADD COLUMN cancelled_by text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'cancel_reason'
  ) THEN
    ALTER TABLE orders ADD COLUMN cancel_reason text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'proof_photo_url'
  ) THEN
    ALTER TABLE orders ADD COLUMN proof_photo_url text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'amount_collected'
  ) THEN
    ALTER TABLE orders ADD COLUMN amount_collected boolean DEFAULT false;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'lead_time_minutes'
  ) THEN
    ALTER TABLE orders ADD COLUMN lead_time_minutes integer;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'version'
  ) THEN
    ALTER TABLE orders ADD COLUMN version integer DEFAULT 1 NOT NULL;
  END IF;
END $$;

-- Create composite index for efficient status-based queries
CREATE INDEX IF NOT EXISTS idx_orders_status_updated 
ON orders(status, updated_at DESC);

-- Create index for courier availability queries
CREATE INDEX IF NOT EXISTS idx_orders_assigned_courier 
ON orders(assigned_courier_id) WHERE assigned_courier_id IS NOT NULL;

-- Create index for cancellation reporting
CREATE INDEX IF NOT EXISTS idx_orders_cancelled 
ON orders(cancelled_at) WHERE cancelled_at IS NOT NULL;

-- Add constraint: cancel_reason required when cancelled_at is set
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'orders_cancel_reason_required'
  ) THEN
    ALTER TABLE orders ADD CONSTRAINT orders_cancel_reason_required
    CHECK (
      (cancelled_at IS NULL AND cancel_reason IS NULL) OR
      (cancelled_at IS NOT NULL AND cancel_reason IS NOT NULL AND length(trim(cancel_reason)) > 0)
    );
  END IF;
END $$;