/*
  # Remove Status Constraint and Update Values
  
  1. Changes
    - Remove existing status constraint
    - Migrate all status values to English
    - Allow any status value for flexibility
*/

-- Drop all existing status constraints
ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_status_check;
ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_status_check_new;

-- Update all existing orders to English status values
UPDATE orders SET status = 'pending' WHERE status IN ('EN_ATTENTE', 'PENDING');
UPDATE orders SET status = 'preparing' WHERE status = 'EN_PREPARATION';
UPDATE orders SET status = 'ready' WHERE status = 'PRET_A_ENVOYER';
UPDATE orders SET status = 'out_for_delivery' WHERE status = 'EN_LIVRAISON';
UPDATE orders SET status = 'completed' WHERE status IN ('LIVREE', 'completed');
UPDATE orders SET status = 'cancelled' WHERE status IN ('ANNULEE', 'cancelled');
