/*
  # Add Product Management Features

  1. Changes
    - Add UPDATE policy for products table to allow authenticated users to update products
    - Add is_hidden column to products table for hiding products from homepage
    - Add out_of_stock_until column for temporary stock management
  
  2. Security
    - Only authenticated users can update products
    - Public users can still view all products (existing SELECT policy)
  
  3. New Fields
    - is_hidden: Boolean to hide product from homepage (default: false)
    - out_of_stock_until: Timestamp for temporary out of stock status (default: null)
*/

-- Add new columns to products table
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS is_hidden boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS out_of_stock_until timestamptz DEFAULT null;

-- Add UPDATE policy for authenticated users
CREATE POLICY "Authenticated users can update products"
  ON products
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Add INSERT policy for authenticated users (for creating products)
CREATE POLICY "Authenticated users can insert products"
  ON products
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Add DELETE policy for authenticated users
CREATE POLICY "Authenticated users can delete products"
  ON products
  FOR DELETE
  TO authenticated
  USING (true);
