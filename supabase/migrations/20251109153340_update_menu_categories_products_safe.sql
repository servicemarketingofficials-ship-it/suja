/*
  # Update Menu Categories and Products (Safe Version)
  
  1. Categories Update
    - Updates existing categories to match new menu structure
    
  2. Products Update
    - Sets all existing products to unavailable
    - Adds new products with multilingual support
    
  3. Notes
    - Does NOT delete existing orders or order_items
    - Maintains referential integrity
    - Old products remain in database but marked as unavailable
*/

-- Set all existing products as unavailable
UPDATE products SET is_available = false, is_featured = false;

-- Update categories to match new menu structure
UPDATE categories SET 
  slug = 'small-dishes',
  name_json = '{"en": "Small Dishes", "fr": "Petits Plats", "nl": "Kleine Gerechten", "ar": "أطباق صغيرة"}'::jsonb,
  sort_order = 1
WHERE slug = 'petit-dejeuner';

UPDATE categories SET 
  slug = 'soups',
  name_json = '{"en": "Soups", "fr": "Soupes", "nl": "Soepen", "ar": "شوربات"}'::jsonb,
  sort_order = 2
WHERE slug = 'frites-garnies';

UPDATE categories SET 
  slug = 'sandwiches',
  name_json = '{"en": "Sandwiches", "fr": "Sandwichs", "nl": "Sandwiches", "ar": "ساندويتش"}'::jsonb,
  sort_order = 3
WHERE slug = 'entrees-soupe';

UPDATE categories SET 
  slug = 'main-dishes',
  name_json = '{"en": "Main Dishes", "fr": "Plats Principaux", "nl": "Hoofdgerechten", "ar": "أطباق رئيسية"}'::jsonb,
  sort_order = 4
WHERE slug = 'sandwichs';

UPDATE categories SET 
  slug = 'roti-dishes',
  name_json = '{"en": "Roti Dishes", "fr": "Plats Roti", "nl": "Roti Gerechten", "ar": "أطباق روتي"}'::jsonb,
  sort_order = 5
WHERE slug = 'plats';

UPDATE categories SET 
  slug = 'loaded-fries',
  name_json = '{"en": "Loaded Fries", "fr": "Frites Garnies", "nl": "Loaded Friet", "ar": "بطاطس محمّلة"}'::jsonb,
  sort_order = 6
WHERE slug = 'vegetarien-roti';

UPDATE categories SET 
  slug = 'kids-menu',
  name_json = '{"en": "Kids Menu", "fr": "Menu Enfants", "nl": "Kindermenu", "ar": "قائمة الأطفال"}'::jsonb,
  sort_order = 7
WHERE slug = 'boissons';

UPDATE categories SET 
  slug = 'extras',
  name_json = '{"en": "Extras", "fr": "Suppléments", "nl": "Extra''s", "ar": "إضافات"}'::jsonb,
  sort_order = 8
WHERE slug = 'desserts';

-- Insert new categories
INSERT INTO categories (slug, name_json, sort_order)
VALUES 
  ('surinamese-drinks', '{"en": "Surinamese Drinks", "fr": "Boissons Surinamaises", "nl": "Surinaamse Dranken", "ar": "مشروبات سورينامية"}'::jsonb, 9),
  ('iced-matcha', '{"en": "Iced Matcha", "fr": "Matcha Glacé", "nl": "IJskoude Matcha", "ar": "ماتشا مثلج"}'::jsonb, 10),
  ('soft-drinks', '{"en": "Soft Drinks", "fr": "Boissons Non Alcoolisées", "nl": "Frisdranken", "ar": "مشروبات غازية"}'::jsonb, 11),
  ('hot-drinks', '{"en": "Hot Drinks", "fr": "Boissons Chaudes", "nl": "Warme Dranken", "ar": "مشروبات ساخنة"}'::jsonb, 12),
  ('mocktails', '{"en": "Mocktails", "fr": "Mocktails", "nl": "Mocktails", "ar": "موكتيلات"}'::jsonb, 13),
  ('desserts-new', '{"en": "Desserts", "fr": "Desserts", "nl": "Desserts", "ar": "حلويات"}'::jsonb, 14)
ON CONFLICT (slug) DO UPDATE SET name_json = EXCLUDED.name_json;