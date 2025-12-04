/*
  # Add DELETE policies for admin cleanup functionality

  1. Security Policies
    - Add DELETE policy for orders table (ADMIN and SUPERADMIN only)
    - Add DELETE policy for order_items table (ADMIN and SUPERADMIN only)
    - Add DELETE policy for status_logs table (ADMIN and SUPERADMIN only)
    - Add DELETE policy for deliveries table (ADMIN and SUPERADMIN only)
    - Add DELETE policy for cancellations table (ADMIN and SUPERADMIN only)
    - Add DELETE policy for delivery_photos table (ADMIN and SUPERADMIN only)

  2. Important Notes
    - Only ADMIN and SUPERADMIN roles can delete orders
    - Cascade deletes are already configured at database level
    - These policies enable the cleanup functionality in history pages
*/

-- Delete policy for orders (ADMIN and SUPERADMIN)
CREATE POLICY "Admins can delete orders"
  ON orders FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role IN ('ADMIN', 'SUPERADMIN')
    )
  );

-- Delete policy for order_items (ADMIN and SUPERADMIN)
CREATE POLICY "Admins can delete order items"
  ON order_items FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role IN ('ADMIN', 'SUPERADMIN')
    )
  );

-- Delete policy for status_logs (ADMIN and SUPERADMIN)
CREATE POLICY "Admins can delete status logs"
  ON status_logs FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role IN ('ADMIN', 'SUPERADMIN')
    )
  );

-- Delete policy for deliveries (ADMIN and SUPERADMIN)
CREATE POLICY "Admins can delete deliveries"
  ON deliveries FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role IN ('ADMIN', 'SUPERADMIN')
    )
  );

-- Delete policy for cancellations (ADMIN and SUPERADMIN)
CREATE POLICY "Admins can delete cancellations"
  ON cancellations FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role IN ('ADMIN', 'SUPERADMIN')
    )
  );

-- Delete policy for delivery_photos if table exists
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables 
    WHERE table_schema = 'public' 
    AND table_name = 'delivery_photos'
  ) THEN
    EXECUTE '
      CREATE POLICY "Admins can delete delivery photos"
        ON delivery_photos FOR DELETE
        TO authenticated
        USING (
          EXISTS (
            SELECT 1 FROM users
            WHERE users.id = auth.uid()
            AND users.role IN (''ADMIN'', ''SUPERADMIN'')
          )
        )
    ';
  END IF;
END $$;