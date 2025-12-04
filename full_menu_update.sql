-- Complete menu update for SUJA Restaurant
-- This script will be split into multiple migrations

-- Get category IDs
DO $$
DECLARE
  cat_small_dishes UUID;
  cat_soups UUID;
  cat_sandwiches UUID;
  cat_main_dishes UUID;
  cat_roti_dishes UUID;
  cat_loaded_fries UUID;
  cat_kids_menu UUID;
  cat_extras UUID;
  cat_surinamese_drinks UUID;
  cat_iced_matcha UUID;
  cat_soft_drinks UUID;
  cat_hot_drinks UUID;
  cat_mocktails UUID;
  cat_desserts UUID;
BEGIN
  SELECT id INTO cat_small_dishes FROM categories WHERE slug = 'small-dishes';
  SELECT id INTO cat_soups FROM categories WHERE slug = 'soups';
  SELECT id INTO cat_sandwiches FROM categories WHERE slug = 'sandwiches';
  SELECT id INTO cat_main_dishes FROM categories WHERE slug = 'main-dishes';
  SELECT id INTO cat_roti_dishes FROM categories WHERE slug = 'roti-dishes';
  SELECT id INTO cat_loaded_fries FROM categories WHERE slug = 'loaded-fries';
  SELECT id INTO cat_kids_menu FROM categories WHERE slug = 'kids-menu';
  SELECT id INTO cat_extras FROM categories WHERE slug = 'extras';
  SELECT id INTO cat_surinamese_drinks FROM categories WHERE slug = 'surinamese-drinks';
  SELECT id INTO cat_iced_matcha FROM categories WHERE slug = 'iced-matcha';
  SELECT id INTO cat_soft_drinks FROM categories WHERE slug = 'soft-drinks';
  SELECT id INTO cat_hot_drinks FROM categories WHERE slug = 'hot-drinks';
  SELECT id INTO cat_mocktails FROM categories WHERE slug = 'mocktails';
  SELECT id INTO cat_desserts FROM categories WHERE slug = 'desserts-new';

  -- SMALL DISHES (6 items)
  INSERT INTO products (category_id, slug, name_json, description_json, price, image_url, is_available, is_featured, allergens)
  VALUES
  (cat_small_dishes, 'chicken-satay-4pcs',
    '{"en": "Chicken Satay (4 pieces)", "fr": "Satay de Poulet (4 pièces)", "nl": "Kip Saté (4 stuks)", "ar": "ساتيه الدجاج (4 قطع)"}'::jsonb,
    '{"en": "Chicken thigh satay with peanut sauce or soy sauce.", "fr": "Satay de cuisse de poulet avec sauce aux cacahuètes ou sauce soja.", "nl": "Kippendijsaté met pindasaus of sojasaus.", "ar": "ساتيه فخذ الدجاج مع صلصة الفول السوداني أو صلصة الصويا."}'::jsonb,
    7000, 'https://images.pexels.com/photos/17740863/pexels-photo-17740863.jpeg', true, true, ARRAY['peanuts', 'soy'])
  ON CONFLICT (slug) DO UPDATE SET
    category_id = EXCLUDED.category_id,
    name_json = EXCLUDED.name_json,
    description_json = EXCLUDED.description_json,
    price = EXCLUDED.price,
    image_url = EXCLUDED.image_url,
    is_available = EXCLUDED.is_available,
    is_featured = EXCLUDED.is_featured,
    allergens = EXCLUDED.allergens,
    updated_at = now();

  INSERT INTO products (category_id, slug, name_json, description_json, price, image_url, is_available, is_featured, allergens)
  VALUES
  (cat_small_dishes, 'spring-roll-1pc',
    '{"en": "Spring Roll (1 piece)", "fr": "Rouleau de Printemps (1 pièce)", "nl": "Loempia (1 stuk)", "ar": "لفائف الربيع (قطعة واحدة)"}'::jsonb,
    '{"en": "Filled with chicken and vegetables.", "fr": "Garni de poulet et de légumes.", "nl": "Gevuld met kip en groenten.", "ar": "محشوة بالدجاج والخضار."}'::jsonb,
    3000, 'https://images.pexels.com/photos/2456435/pexels-photo-2456435.jpeg', true, false, ARRAY[]::text[])
  ON CONFLICT (slug) DO UPDATE SET
    category_id = EXCLUDED.category_id,
    name_json = EXCLUDED.name_json,
    description_json = EXCLUDED.description_json,
    price = EXCLUDED.price,
    image_url = EXCLUDED.image_url,
    is_available = EXCLUDED.is_available,
    is_featured = EXCLUDED.is_featured,
    allergens = EXCLUDED.allergens,
    updated_at = now();

  INSERT INTO products (category_id, slug, name_json, description_json, price, image_url, is_available, is_featured, allergens)
  VALUES
  (cat_small_dishes, 'bara-fried',
    '{"en": "Bara", "fr": "Bara", "nl": "Bara", "ar": "بارا"}'::jsonb,
    '{"en": "Fried spiced dough.", "fr": "Pâte épicée frite.", "nl": "Gebakken gekruid deeg.", "ar": "عجين متبل مقلي."}'::jsonb,
    4000, 'https://images.pexels.com/photos/1893556/pexels-photo-1893556.jpeg', true, false, ARRAY['gluten'])
  ON CONFLICT (slug) DO UPDATE SET
    category_id = EXCLUDED.category_id,
    name_json = EXCLUDED.name_json,
    description_json = EXCLUDED.description_json,
    price = EXCLUDED.price,
    image_url = EXCLUDED.image_url,
    is_available = EXCLUDED.is_available,
    is_featured = EXCLUDED.is_featured,
    allergens = EXCLUDED.allergens,
    updated_at = now();

  INSERT INTO products (category_id, slug, name_json, description_json, price, image_url, is_available, is_featured, allergens)
  VALUES
  (cat_small_dishes, 'pangsit-shrimp-6pcs',
    '{"en": "Pangsit & Shrimp (6 pieces)", "fr": "Pangsit & Crevettes (6 pièces)", "nl": "Pangsit & Garnalen (6 stuks)", "ar": "بانقسيت وروبيان (6 قطع)"}'::jsonb,
    '{"en": "Crispy pastry pockets filled with chicken, shrimp, and herbs. Served with a delicious homemade sauce.", "fr": "Pochettes croustillantes garnies de poulet, crevettes et herbes. Servies avec une délicieuse sauce maison.", "nl": "Krokante deegzakjes gevuld met kip, garnalen en kruiden. Geserveerd met een heerlijke huisgemaakte saus.", "ar": "جيوب معجنات مقرمشة محشوة بالدجاج والروبيان والأعشاب. تقدم مع صلصة منزلية لذيذة."}'::jsonb,
    6000, 'https://images.pexels.com/photos/4518843/pexels-photo-4518843.jpeg', true, true, ARRAY['shellfish', 'gluten'])
  ON CONFLICT (slug) DO UPDATE SET
    category_id = EXCLUDED.category_id,
    name_json = EXCLUDED.name_json,
    description_json = EXCLUDED.description_json,
    price = EXCLUDED.price,
    image_url = EXCLUDED.image_url,
    is_available = EXCLUDED.is_available,
    is_featured = EXCLUDED.is_featured,
    allergens = EXCLUDED.allergens,
    updated_at = now();

  INSERT INTO products (category_id, slug, name_json, description_json, price, image_url, is_available, is_featured, allergens)
  VALUES
  (cat_small_dishes, 'pitjel-dish',
    '{"en": "Pitjel", "fr": "Pitjel", "nl": "Pitjel", "ar": "بيتجيل"}'::jsonb,
    '{"en": "Green beans, cabbage, Tauge, egg, sate sauce.", "fr": "Haricots verts, chou, Tauge, œuf, sauce satay.", "nl": "Sperziebonen, kool, Tauge, ei, satesaus.", "ar": "فاصوليا خضراء، ملفوف، تاوجي، بيض، صلصة ساتيه."}'::jsonb,
    6000, 'https://yfkvkwtzvwprcdhsxegl.supabase.co/storage/v1/object/public/menu-images/Pitjel.jpg', true, false, ARRAY['peanuts', 'egg'])
  ON CONFLICT (slug) DO UPDATE SET
    category_id = EXCLUDED.category_id,
    name_json = EXCLUDED.name_json,
    description_json = EXCLUDED.description_json,
    price = EXCLUDED.price,
    image_url = EXCLUDED.image_url,
    is_available = EXCLUDED.is_available,
    is_featured = EXCLUDED.is_featured,
    allergens = EXCLUDED.allergens,
    updated_at = now();

  INSERT INTO products (category_id, slug, name_json, description_json, price, image_url, is_available, is_featured, allergens)
  VALUES
  (cat_small_dishes, 'tempura-shrimp-6pcs',
    '{"en": "Tempura Shrimp (6 pieces)", "fr": "Crevettes Tempura (6 pièces)", "nl": "Tempura Garnalen (6 stuks)", "ar": "روبيان تمبورا (6 قطع)"}'::jsonb,
    '{"en": "Deep-fried shrimp served with a homemade chili-mayonnaise sauce.", "fr": "Crevettes frites servies avec une sauce chili-mayonnaise maison.", "nl": "Gefrituurde garnalen geserveerd met een huisgemaakte chili-mayonaisesaus.", "ar": "روبيان مقلي يقدم مع صلصة مايونيز الفلفل الحار المنزلية."}'::jsonb,
    6000, 'https://images.pexels.com/photos/2374946/pexels-photo-2374946.jpeg', true, false, ARRAY['shellfish', 'gluten', 'egg'])
  ON CONFLICT (slug) DO UPDATE SET
    category_id = EXCLUDED.category_id,
    name_json = EXCLUDED.name_json,
    description_json = EXCLUDED.description_json,
    price = EXCLUDED.price,
    image_url = EXCLUDED.image_url,
    is_available = EXCLUDED.is_available,
    is_featured = EXCLUDED.is_featured,
    allergens = EXCLUDED.allergens,
    updated_at = now();

END $$;
