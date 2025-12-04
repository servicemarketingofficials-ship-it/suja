/*
  # Source Tracking & Linear Order Flow Enhancement
  
  This migration adds source tracking fields and ensures proper linear order flow setup.
  
  ## 1. New Source Tracking Columns
    - `source_channel` (text): Origin channel - web, kiosk, phone, whatsapp, walkin, partner, franchise, social, other
    - `source_label` (text): Detailed label like "QR table 12", "Instagram bio link"
    - `referrer_url` (text): Referring URL from document.referrer
    - `created_from_locale` (text): Language code at time of creation (fr/en/nl/ar)
  
  ## 2. Status Flow Update
    - Ensure status enum supports: EN_ATTENTE, EN_PREPARATION, PRET_A_ENVOYER, EN_LIVRAISON, LIVREE, ANNULEE
    - Update existing records to use new status names if needed
  
  ## 3. Actor Tracking Enhancement
    - Ensure lastUpdatedBy field exists and is properly indexed
  
  ## 4. Indexes
    - Add index on source_channel for analytics
    - Add index on created_from_locale for i18n reporting
  
  ## Security
    - Maintain all existing RLS policies
*/

-- Add source tracking columns
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'source_channel'
  ) THEN
    ALTER TABLE orders ADD COLUMN source_channel text DEFAULT 'web';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'source_label'
  ) THEN
    ALTER TABLE orders ADD COLUMN source_label text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'referrer_url'
  ) THEN
    ALTER TABLE orders ADD COLUMN referrer_url text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'created_from_locale'
  ) THEN
    ALTER TABLE orders ADD COLUMN created_from_locale text DEFAULT 'fr';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'last_updated_by'
  ) THEN
    ALTER TABLE orders ADD COLUMN last_updated_by text;
  END IF;
END $$;

-- Drop old status constraints if they exist
ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_status_check;
ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_status_check_new;

-- Migrate existing status values to new linear flow names
UPDATE orders SET status = 'EN_ATTENTE' WHERE status IN ('pending', 'confirmed');
UPDATE orders SET status = 'EN_PREPARATION' WHERE status = 'preparing';
UPDATE orders SET status = 'PRET_A_ENVOYER' WHERE status = 'ready';
UPDATE orders SET status = 'EN_LIVRAISON' WHERE status = 'out_for_delivery';
UPDATE orders SET status = 'LIVREE' WHERE status = 'completed';
UPDATE orders SET status = 'ANNULEE' WHERE status = 'cancelled';

-- Add comprehensive source_channel constraint
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'orders_source_channel_check'
  ) THEN
    ALTER TABLE orders ADD CONSTRAINT orders_source_channel_check
    CHECK (source_channel IN ('web', 'kiosk', 'phone', 'whatsapp', 'walkin', 'partner', 'franchise', 'social', 'other'));
  END IF;
END $$;

-- Add locale constraint
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'orders_locale_check'
  ) THEN
    ALTER TABLE orders ADD CONSTRAINT orders_locale_check
    CHECK (created_from_locale IN ('fr', 'en', 'nl', 'ar'));
  END IF;
END $$;

-- Add actor role constraint for last_updated_by
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'orders_last_updated_by_check'
  ) THEN
    ALTER TABLE orders ADD CONSTRAINT orders_last_updated_by_check
    CHECK (last_updated_by IN ('ADMIN', 'CAISSE', 'KITCHEN', 'LIVREUR', 'SYSTEM') OR last_updated_by IS NULL);
  END IF;
END $$;

-- Create indexes for analytics and filtering
CREATE INDEX IF NOT EXISTS idx_orders_source_channel ON orders(source_channel);
CREATE INDEX IF NOT EXISTS idx_orders_created_locale ON orders(created_from_locale);
CREATE INDEX IF NOT EXISTS idx_orders_last_updated_by ON orders(last_updated_by) WHERE last_updated_by IS NOT NULL;

-- Add actor_role to status_logs if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'status_logs' AND column_name = 'actor_role'
  ) THEN
    ALTER TABLE status_logs ADD COLUMN actor_role text;
  END IF;
END $$;

-- Add constraint for actor_role in status_logs
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'status_logs_actor_role_check'
  ) THEN
    ALTER TABLE status_logs ADD CONSTRAINT status_logs_actor_role_check
    CHECK (actor_role IN ('ADMIN', 'CAISSE', 'KITCHEN', 'LIVREUR', 'SYSTEM') OR actor_role IS NULL);
  END IF;
END $$;