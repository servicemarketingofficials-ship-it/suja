/*
  # Split Products and Add Product-Level Option Groups
  
  1. Product Splits
    - Split Fernandes into 4 colors
    - Split Oasis into 2 flavors
    - Split Sidi Ali/Oulmes into 4 sizes
    - Split Virgin Mojito into 2 types
    - Split Nasi/Bami in Extras
    
  2. Schema Changes
    - Add option_group_json to products table for product-level filters
    
  3. Product Filters
    - Ice-Tea Homemade: Flavor selection
    - Matcha flavored: Flavor selection
    - Shrimps: Sauce selection
    - Sandwiches with Bara: Bread selection with price modifier
*/

-- Add option_group_json column to products table
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS option_group_json jsonb DEFAULT NULL;

DO $$
DECLARE
  cat_soft UUID;
  cat_extra UUID;
  cat_mock UUID;
  cat_matcha UUID;
BEGIN
  SELECT id INTO cat_soft FROM categories WHERE slug = 'soft-drinks';
  SELECT id INTO cat_extra FROM categories WHERE slug = 'extras';
  SELECT id INTO cat_mock FROM categories WHERE slug = 'mocktails';
  SELECT id INTO cat_matcha FROM categories WHERE slug = 'iced-matcha';

  -- DELETE OLD COMBINED PRODUCTS
  DELETE FROM products WHERE slug IN ('drink-fernandes', 'soft-oasis', 'soft-sidi-ali-075l', 'mocktail-virgin-mojito', 'extra-nasi-bami');

  -- SPLIT FERNANDES INTO 4 COLORS
  INSERT INTO products (category_id, slug, name_json, description_json, price, image_url, is_available, is_featured, allergens) VALUES
  (cat_soft, 'fernandes-blue', '{"en":"Fernandes Blue","fr":"Fernandes Bleu","nl":"Fernandes Blauw","ar":"فرنانديز أزرق"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 5000, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, false, ARRAY[]::text[]),
  (cat_soft, 'fernandes-green', '{"en":"Fernandes Green","fr":"Fernandes Vert","nl":"Fernandes Groen","ar":"فرنانديز أخضر"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 5000, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, false, ARRAY[]::text[]),
  (cat_soft, 'fernandes-yellow', '{"en":"Fernandes Yellow","fr":"Fernandes Jaune","nl":"Fernandes Geel","ar":"فرنانديز أصفر"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 5000, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, false, ARRAY[]::text[]),
  (cat_soft, 'fernandes-red', '{"en":"Fernandes Red","fr":"Fernandes Rouge","nl":"Fernandes Rood","ar":"فرنانديز أحمر"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 5000, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, false, ARRAY[]::text[])
  ON CONFLICT (slug) DO UPDATE SET name_json=EXCLUDED.name_json, price=EXCLUDED.price, is_available=true;

  -- SPLIT OASIS INTO 2 FLAVORS
  INSERT INTO products (category_id, slug, name_json, description_json, price, image_url, is_available, is_featured, allergens) VALUES
  (cat_soft, 'oasis-tropical', '{"en":"Oasis Tropical","fr":"Oasis Tropical","nl":"Oasis Tropical","ar":"واحة استوائية"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 3000, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, false, ARRAY[]::text[]),
  (cat_soft, 'oasis-raspberry', '{"en":"Oasis Raspberry","fr":"Oasis Framboise","nl":"Oasis Framboos","ar":"واحة توت"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 3000, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, false, ARRAY[]::text[])
  ON CONFLICT (slug) DO UPDATE SET name_json=EXCLUDED.name_json, price=EXCLUDED.price, is_available=true;

  -- SPLIT SIDI ALI / OULMES INTO 4 PRODUCTS
  -- Keep existing 0.5L products, add 0.75L versions
  INSERT INTO products (category_id, slug, name_json, description_json, price, image_url, is_available, is_featured, allergens) VALUES
  (cat_soft, 'oulmes-05l', '{"en":"Oulmes 0.5L","fr":"Oulmès 0.5L","nl":"Oulmes 0.5L","ar":"أولمس 0.5 لتر"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 2000, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, false, ARRAY[]::text[]),
  (cat_soft, 'sidi-ali-075l', '{"en":"Sidi Ali Water 0.75L","fr":"Eau Sidi Ali 0.75L","nl":"Sidi Ali Water 0.75L","ar":"ماء سيدي علي 0.75 لتر"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 4000, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, false, ARRAY[]::text[]),
  (cat_soft, 'oulmes-075l', '{"en":"Oulmes 0.75L","fr":"Oulmès 0.75L","nl":"Oulmes 0.75L","ar":"أولمس 0.75 لتر"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 4000, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, false, ARRAY[]::text[])
  ON CONFLICT (slug) DO UPDATE SET name_json=EXCLUDED.name_json, price=EXCLUDED.price, is_available=true;

  -- SPLIT VIRGIN MOJITO INTO 2 TYPES
  INSERT INTO products (category_id, slug, name_json, description_json, price, image_url, is_available, is_featured, allergens) VALUES
  (cat_mock, 'virgin-mojito', '{"en":"Virgin Mojito","fr":"Mojito Virgin","nl":"Virgin Mojito","ar":"موهيتو فيرجن"}'::jsonb, '{"en":"A sparkling combination of coconut water, lime juice, cane sugar syrup and mint, served with ice and mint.","fr":"Une combinaison pétillante d''eau de coco, jus de citron vert, sirop de sucre de canne et menthe, servie avec glace et menthe.","nl":"Een sprankelende combinatie van kokoswater, limoensap, rietsuikersiroop en munt, geserveerd met ijs en munt.","ar":"مزيج فوار من ماء جوز الهند وعصير الليمون وشراب سكر القصب والنعناع، يقدم مع الثلج والنعناع."}'::jsonb, 8000, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, false, ARRAY[]::text[]),
  (cat_mock, 'mojito-red-fruit', '{"en":"Mojito Red Fruit","fr":"Mojito Fruits Rouges","nl":"Mojito Rood Fruit","ar":"موهيتو فاكهة حمراء"}'::jsonb, '{"en":"A sparkling combination of coconut water, lime juice, cane sugar syrup, mint and red fruit, served with ice and mint.","fr":"Une combinaison pétillante d''eau de coco, jus de citron vert, sirop de sucre de canne, menthe et fruits rouges, servie avec glace et menthe.","nl":"Een sprankelende combinatie van kokoswater, limoensap, rietsuikersiroop, munt en rood fruit, geserveerd met ijs en munt.","ar":"مزيج فوار من ماء جوز الهند وعصير الليمون وشراب سكر القصب والنعناع والفاكهة الحمراء، يقدم مع الثلج والنعناع."}'::jsonb, 8000, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, false, ARRAY[]::text[])
  ON CONFLICT (slug) DO UPDATE SET name_json=EXCLUDED.name_json, description_json=EXCLUDED.description_json, price=EXCLUDED.price, is_available=true;

  -- SPLIT NASI/BAMI IN EXTRAS
  INSERT INTO products (category_id, slug, name_json, description_json, price, image_url, is_available, is_featured, allergens) VALUES
  (cat_extra, 'extra-nasi', '{"en":"Nasi","fr":"Nasi","nl":"Nasi","ar":"ناسي"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 5000, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, false, ARRAY[]::text[]),
  (cat_extra, 'extra-bami', '{"en":"Bami","fr":"Bami","nl":"Bami","ar":"بامي"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 5000, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, false, ARRAY[]::text[])
  ON CONFLICT (slug) DO UPDATE SET name_json=EXCLUDED.name_json, price=EXCLUDED.price, is_available=true;

  -- ADD PRODUCT-LEVEL FILTERS

  -- Ice-Tea Homemade: Flavor selection
  UPDATE products SET option_group_json = '{
    "en": {"title": "Flavor", "required": true, "options": [
      {"value": "peach", "label": "Peach", "priceModifier": 0},
      {"value": "lemon", "label": "Lemon", "priceModifier": 0},
      {"value": "red_fruit", "label": "Red Fruit", "priceModifier": 0},
      {"value": "mango_pineapple", "label": "Mango Pineapple", "priceModifier": 0}
    ]},
    "fr": {"title": "Parfum", "required": true, "options": [
      {"value": "peach", "label": "Pêche", "priceModifier": 0},
      {"value": "lemon", "label": "Citron", "priceModifier": 0},
      {"value": "red_fruit", "label": "Fruits Rouges", "priceModifier": 0},
      {"value": "mango_pineapple", "label": "Ananas Mangue", "priceModifier": 0}
    ]},
    "nl": {"title": "Smaak", "required": true, "options": [
      {"value": "peach", "label": "Perzik", "priceModifier": 0},
      {"value": "lemon", "label": "Citroen", "priceModifier": 0},
      {"value": "red_fruit", "label": "Rood Fruit", "priceModifier": 0},
      {"value": "mango_pineapple", "label": "Mango Ananas", "priceModifier": 0}
    ]},
    "ar": {"title": "النكهة", "required": true, "options": [
      {"value": "peach", "label": "خوخ", "priceModifier": 0},
      {"value": "lemon", "label": "ليمون", "priceModifier": 0},
      {"value": "red_fruit", "label": "فاكهة حمراء", "priceModifier": 0},
      {"value": "mango_pineapple", "label": "مانجو أناناس", "priceModifier": 0}
    ]}
  }'::jsonb WHERE slug = 'soft-ice-tea-homemade';

  -- Matcha flavored: Flavor selection
  UPDATE products SET option_group_json = '{
    "en": {"title": "Flavor", "required": true, "options": [
      {"value": "passion_fruit", "label": "Passion Fruit", "priceModifier": 0},
      {"value": "mango", "label": "Mango", "priceModifier": 0},
      {"value": "strawberry", "label": "Strawberry", "priceModifier": 0},
      {"value": "cherry", "label": "Cherry", "priceModifier": 0}
    ]},
    "fr": {"title": "Parfum", "required": true, "options": [
      {"value": "passion_fruit", "label": "Fruit de la Passion", "priceModifier": 0},
      {"value": "mango", "label": "Mangue", "priceModifier": 0},
      {"value": "strawberry", "label": "Fraise", "priceModifier": 0},
      {"value": "cherry", "label": "Cerise", "priceModifier": 0}
    ]},
    "nl": {"title": "Smaak", "required": true, "options": [
      {"value": "passion_fruit", "label": "Passievrucht", "priceModifier": 0},
      {"value": "mango", "label": "Mango", "priceModifier": 0},
      {"value": "strawberry", "label": "Aardbei", "priceModifier": 0},
      {"value": "cherry", "label": "Kers", "priceModifier": 0}
    ]},
    "ar": {"title": "النكهة", "required": true, "options": [
      {"value": "passion_fruit", "label": "فاكهة العاطفة", "priceModifier": 0},
      {"value": "mango", "label": "مانجو", "priceModifier": 0},
      {"value": "strawberry", "label": "فراولة", "priceModifier": 0},
      {"value": "cherry", "label": "كرز", "priceModifier": 0}
    ]}
  }'::jsonb WHERE slug = 'matcha-flavored';

  -- Shrimps (Extras): Sauce selection
  UPDATE products SET option_group_json = '{
    "en": {"title": "Sauce", "required": true, "options": [
      {"value": "curry", "label": "Curry", "priceModifier": 0},
      {"value": "sweet_sour", "label": "Sweet & Sour", "priceModifier": 0}
    ]},
    "fr": {"title": "Sauce", "required": true, "options": [
      {"value": "curry", "label": "Curry", "priceModifier": 0},
      {"value": "sweet_sour", "label": "Aigre-Douce", "priceModifier": 0}
    ]},
    "nl": {"title": "Saus", "required": true, "options": [
      {"value": "curry", "label": "Kerrie", "priceModifier": 0},
      {"value": "sweet_sour", "label": "Zoetzuur", "priceModifier": 0}
    ]},
    "ar": {"title": "الصلصة", "required": true, "options": [
      {"value": "curry", "label": "كاري", "priceModifier": 0},
      {"value": "sweet_sour", "label": "حلو وحامض", "priceModifier": 0}
    ]}
  }'::jsonb WHERE slug = 'extra-shrimps';

  -- Sandwiches with "Bara +10dh": Bread selection with price modifier
  UPDATE products SET option_group_json = '{
    "en": {"title": "Bread", "required": true, "options": [
      {"value": "normal", "label": "Normal", "priceModifier": 0},
      {"value": "bara", "label": "Bara", "priceModifier": 1000}
    ]},
    "fr": {"title": "Pain", "required": true, "options": [
      {"value": "normal", "label": "Normal", "priceModifier": 0},
      {"value": "bara", "label": "Bara", "priceModifier": 1000}
    ]},
    "nl": {"title": "Brood", "required": true, "options": [
      {"value": "normal", "label": "Normaal", "priceModifier": 0},
      {"value": "bara", "label": "Bara", "priceModifier": 1000}
    ]},
    "ar": {"title": "الخبز", "required": true, "options": [
      {"value": "normal", "label": "عادي", "priceModifier": 0},
      {"value": "bara", "label": "بارا", "priceModifier": 1000}
    ]}
  }'::jsonb WHERE slug IN (
    'sand-chicken-satay',
    'sand-chicken-curry',
    'sand-chicken-ketjap',
    'sand-lamb-curry',
    'sand-bakkeljauw',
    'sand-shrimp-curry',
    'sand-shrimp-sweet-sour'
  );

END $$;