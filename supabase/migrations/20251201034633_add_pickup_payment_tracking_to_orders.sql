/*
  # Add Pickup and Payment Tracking to Orders

  1. Changes to `orders` table
    - Add `picked_up_at` timestamp to track when courier picks up order
    - Add `payment_received` boolean to track if courier received payment
    - Add `payment_received_at` timestamp to track when payment was received
    
  2. Purpose
    - Enable livreurs to confirm order pickup from restaurant
    - Enable livreurs to confirm payment receipt from customer
    - Provide complete audit trail for delivery workflow
    
  3. Workflow
    - Order assigned to courier (existing: assigned_courier_id)
    - Courier picks up from restaurant (new: picked_up_at)
    - Courier delivers to customer (existing: delivered_at)
    - Courier confirms payment received (new: payment_received, payment_received_at)
*/

-- Add pickup tracking field
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'picked_up_at'
  ) THEN
    ALTER TABLE orders ADD COLUMN picked_up_at timestamptz;
  END IF;
END $$;

-- Add payment received tracking fields
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'payment_received'
  ) THEN
    ALTER TABLE orders ADD COLUMN payment_received boolean DEFAULT false;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'payment_received_at'
  ) THEN
    ALTER TABLE orders ADD COLUMN payment_received_at timestamptz;
  END IF;
END $$;