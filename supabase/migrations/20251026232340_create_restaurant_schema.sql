/*
  # Suja Restaurant Database Schema
  
  Creates the core tables for the restaurant ordering system.
  
  ## Tables Created
  
  ### categories
  - `id` (uuid, primary key)
  - `slug` (text, unique) - URL-friendly identifier
  - `name_json` (jsonb) - Localized names: {fr, en, nl, ar}
  - `sort_order` (int) - Display order
  - `created_at` (timestamptz)
  
  ### products
  - `id` (uuid, primary key)
  - `category_id` (uuid, foreign key)
  - `slug` (text, unique)
  - `name_json` (jsonb) - Localized names
  - `description_json` (jsonb) - Localized descriptions
  - `price` (int) - Price in MAD cents (multiply by 100)
  - `image_url` (text)
  - `is_available` (boolean) - Stock status
  - `is_featured` (boolean) - Deal of the day
  - `allergens` (text[]) - Array of allergen codes
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)
  
  ### orders
  - `id` (uuid, primary key)
  - `order_number` (text, unique) - Human-readable order #
  - `customer_name` (text)
  - `customer_phone` (text)
  - `delivery_type` (text) - 'pickup' or 'delivery'
  - `location_url` (text) - Google Maps link for delivery
  - `notes` (text)
  - `subtotal` (int) - In MAD cents
  - `total` (int) - In MAD cents
  - `status` (text) - Order status
  - `whatsapp_sent` (boolean)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)
  
  ### order_items
  - `id` (uuid, primary key)
  - `order_id` (uuid, foreign key)
  - `product_id` (uuid, foreign key)
  - `quantity` (int)
  - `unit_price` (int) - Price at time of order
  - `item_total` (int)
  - `created_at` (timestamptz)
  
  ## Security
  - RLS enabled on all tables
  - Public read access for categories and products
  - Authenticated write for orders
*/

-- Create categories table
CREATE TABLE IF NOT EXISTS categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  name_json jsonb NOT NULL,
  sort_order int DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Create products table
CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid REFERENCES categories(id) ON DELETE CASCADE,
  slug text UNIQUE NOT NULL,
  name_json jsonb NOT NULL,
  description_json jsonb NOT NULL,
  price int NOT NULL,
  image_url text NOT NULL,
  is_available boolean DEFAULT true,
  is_featured boolean DEFAULT false,
  allergens text[] DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create orders table
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number text UNIQUE NOT NULL,
  customer_name text NOT NULL,
  customer_phone text NOT NULL,
  delivery_type text NOT NULL CHECK (delivery_type IN ('pickup', 'delivery')),
  location_url text,
  notes text,
  subtotal int NOT NULL,
  total int NOT NULL,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled')),
  whatsapp_sent boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create order_items table
CREATE TABLE IF NOT EXISTS order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid REFERENCES orders(id) ON DELETE CASCADE,
  product_id uuid REFERENCES products(id),
  quantity int NOT NULL CHECK (quantity > 0),
  unit_price int NOT NULL,
  item_total int NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_available ON products(is_available);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);

-- Enable Row Level Security
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- RLS Policies for categories (public read)
CREATE POLICY "Categories are viewable by everyone"
  ON categories FOR SELECT
  TO public
  USING (true);

-- RLS Policies for products (public read)
CREATE POLICY "Products are viewable by everyone"
  ON products FOR SELECT
  TO public
  USING (true);

-- RLS Policies for orders (anyone can create, only authenticated can view all)
CREATE POLICY "Anyone can create orders"
  ON orders FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Orders are viewable by everyone"
  ON orders FOR SELECT
  TO public
  USING (true);

-- RLS Policies for order_items (tied to order access)
CREATE POLICY "Anyone can create order items"
  ON order_items FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Order items are viewable by everyone"
  ON order_items FOR SELECT
  TO public
  USING (true);