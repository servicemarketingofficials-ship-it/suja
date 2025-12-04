/*
  # Add Foreign Key for Assigned Courier
  
  1. Changes
    - Add foreign key constraint from orders.assigned_courier_id to users.id
    - This enables proper joining of courier data in queries
    - Uses ON DELETE SET NULL to preserve order history if courier is deleted
  
  2. Security
    - No RLS changes needed, relies on existing orders table policies
*/

-- Add foreign key constraint for assigned_courier_id
ALTER TABLE orders
DROP CONSTRAINT IF EXISTS orders_assigned_courier_id_fkey;

ALTER TABLE orders
ADD CONSTRAINT orders_assigned_courier_id_fkey
FOREIGN KEY (assigned_courier_id)
REFERENCES users(id)
ON DELETE SET NULL;
