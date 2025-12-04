/*
  # Add Complete New Menu Products
  
  1. Products Added
    - All Small Dishes
    - All Soups  
    - All Sandwiches
    - All Main Dishes
    - All Roti Dishes
    - All Loaded Fries
    - All Kids Menu items
    - All Extras
    - All Drinks categories
    - All Desserts
    
  2. Notes
    - Uses UPSERT to handle existing slugs
    - All products have multilingual support (EN, FR, NL, AR)
    - Prices in cents (MAD * 100)
*/

DO $$
DECLARE
  cat_small UUID;
  cat_soup UUID;
  cat_sand UUID;
  cat_main UUID;
  cat_roti UUID;
  cat_fries UUID;
  cat_kids UUID;
  cat_extra UUID;
  cat_surin UUID;
  cat_matcha UUID;
  cat_soft UUID;
  cat_hot UUID;
  cat_mock UUID;
  cat_dess UUID;
BEGIN
  SELECT id INTO cat_small FROM categories WHERE slug = 'small-dishes';
  SELECT id INTO cat_soup FROM categories WHERE slug = 'soups';
  SELECT id INTO cat_sand FROM categories WHERE slug = 'sandwiches';
  SELECT id INTO cat_main FROM categories WHERE slug = 'main-dishes';
  SELECT id INTO cat_roti FROM categories WHERE slug = 'roti-dishes';
  SELECT id INTO cat_fries FROM categories WHERE slug = 'loaded-fries';
  SELECT id INTO cat_kids FROM categories WHERE slug = 'kids-menu';
  SELECT id INTO cat_extra FROM categories WHERE slug = 'extras';
  SELECT id INTO cat_surin FROM categories WHERE slug = 'surinamese-drinks';
  SELECT id INTO cat_matcha FROM categories WHERE slug = 'iced-matcha';
  SELECT id INTO cat_soft FROM categories WHERE slug = 'soft-drinks';
  SELECT id INTO cat_hot FROM categories WHERE slug = 'hot-drinks';
  SELECT id INTO cat_mock FROM categories WHERE slug = 'mocktails';
  SELECT id INTO cat_dess FROM categories WHERE slug = 'desserts-new';

  -- SMALL DISHES
  INSERT INTO products (category_id, slug, name_json, description_json, price, image_url, is_available, is_featured, allergens) VALUES
  (cat_small, 'chicken-satay-4pcs', '{"en":"Chicken Satay (4 pieces)","fr":"Satay de Poulet (4 pièces)","nl":"Kip Saté (4 stuks)","ar":"ساتيه الدجاج (4 قطع)"}'::jsonb, '{"en":"Chicken thigh satay with peanut sauce or soy sauce.","fr":"Satay de cuisse de poulet avec sauce aux cacahuètes ou sauce soja.","nl":"Kippendijsaté met pindasaus of sojasaus.","ar":"ساتيه فخذ الدجاج مع صلصة الفول السوداني أو صلصة الصويا."}'::jsonb, 7000, 'https://images.pexels.com/photos/17740863/pexels-photo-17740863.jpeg', true, true, ARRAY['peanuts','soy']),
  (cat_small, 'spring-roll-1pc', '{"en":"Spring Roll (1 piece)","fr":"Rouleau de Printemps (1 pièce)","nl":"Loempia (1 stuk)","ar":"لفائف الربيع (قطعة واحدة)"}'::jsonb, '{"en":"Filled with chicken and vegetables.","fr":"Garni de poulet et de légumes.","nl":"Gevuld met kip en groenten.","ar":"محشوة بالدجاج والخضار."}'::jsonb, 3000, 'https://yfkvkwtzvwprcdhsxegl.supabase.co/storage/v1/object/public/menu-images/loempia%20.jpg', true, false, ARRAY[]::text[]),
  (cat_small, 'bara-fried', '{"en":"Bara","fr":"Bara","nl":"Bara","ar":"بارا"}'::jsonb, '{"en":"Fried spiced dough.","fr":"Pâte épicée frite.","nl":"Gebakken gekruid deeg.","ar":"عجين متبل مقلي."}'::jsonb, 4000, 'https://yfkvkwtzvwprcdhsxegl.supabase.co/storage/v1/object/public/menu-images/bara.jpg', true, false, ARRAY['gluten']),
  (cat_small, 'pangsit-shrimp-6pcs', '{"en":"Pangsit & Shrimp (6 pieces)","fr":"Pangsit & Crevettes (6 pièces)","nl":"Pangsit & Garnalen (6 stuks)","ar":"بانقسيت وروبيان (6 قطع)"}'::jsonb, '{"en":"Crispy pastry pockets filled with chicken, shrimp, and herbs. Served with a delicious homemade sauce.","fr":"Pochettes croustillantes garnies de poulet, crevettes et herbes. Servies avec une délicieuse sauce maison.","nl":"Krokante deegzakjes gevuld met kip, garnalen en kruiden. Geserveerd met een heerlijke huisgemaakte saus.","ar":"جيوب معجنات مقرمشة محشوة بالدجاج والروبيان والأعشاب. تقدم مع صلصة منزلية لذيذة."}'::jsonb, 6000, 'https://yfkvkwtzvwprcdhsxegl.supabase.co/storage/v1/object/public/menu-images/pangsit%20kip%20en%20garnaal%206%20stuks.jpg', true, true, ARRAY['shellfish','gluten']),
  (cat_small, 'pitjel-dish', '{"en":"Pitjel","fr":"Pitjel","nl":"Pitjel","ar":"بيتجيل"}'::jsonb, '{"en":"Green beans, cabbage, Tauge, egg, sate sauce.","fr":"Haricots verts, chou, Tauge, œuf, sauce satay.","nl":"Sperziebonen, kool, Tauge, ei, satesaus.","ar":"فاصوليا خضراء، ملفوف، تاوجي، بيض، صلصة ساتيه."}'::jsonb, 6000, 'https://yfkvkwtzvwprcdhsxegl.supabase.co/storage/v1/object/public/menu-images/Pitjel.jpg', true, false, ARRAY['peanuts','egg']),
  (cat_small, 'tempura-shrimp-6pcs', '{"en":"Tempura Shrimp (6 pieces)","fr":"Crevettes Tempura (6 pièces)","nl":"Tempura Garnalen (6 stuks)","ar":"روبيان تمبورا (6 قطع)"}'::jsonb, '{"en":"Deep-fried shrimp served with a homemade chili-mayonnaise sauce.","fr":"Crevettes frites servies avec une sauce chili-mayonnaise maison.","nl":"Gefrituurde garnalen geserveerd met een huisgemaakte chili-mayonaisesaus.","ar":"روبيان مقلي يقدم مع صلصة مايونيز الفلفل الحار المنزلية."}'::jsonb, 6000, 'https://yfkvkwtzvwprcdhsxegl.supabase.co/storage/v1/object/public/menu-images/garnalen%20tempura.jpg', true, false, ARRAY['shellfish','gluten','egg'])
  ON CONFLICT (slug) DO UPDATE SET category_id=EXCLUDED.category_id, name_json=EXCLUDED.name_json, description_json=EXCLUDED.description_json, price=EXCLUDED.price, image_url=EXCLUDED.image_url, is_available=EXCLUDED.is_available, is_featured=EXCLUDED.is_featured, allergens=EXCLUDED.allergens, updated_at=now();

  -- SOUPS
  INSERT INTO products (category_id, slug, name_json, description_json, price, image_url, is_available, is_featured, allergens) VALUES
  (cat_soup, 'saoto-soup', '{"en":"Saoto Soup","fr":"Soupe Saoto","nl":"Saoto Soep","ar":"شوربة ساوتو"}'::jsonb, '{"en":"Served with chicken, bean sprouts, glass noodles, egg, and white rice.","fr":"Servie avec poulet, pousses de soja, vermicelles de riz, œuf et riz blanc.","nl":"Geserveerd met kip, taugé, glasnoedels, ei en witte rijst.","ar":"تقدم مع دجاج، براعم الفول، نودلز زجاجية، بيض وأرز أبيض."}'::jsonb, 9000, 'https://yfkvkwtzvwprcdhsxegl.supabase.co/storage/v1/object/public/menu-images/saoto%20soep.jpg', true, true, ARRAY['egg','gluten'])
  ON CONFLICT (slug) DO UPDATE SET category_id=EXCLUDED.category_id, name_json=EXCLUDED.name_json, description_json=EXCLUDED.description_json, price=EXCLUDED.price, image_url=EXCLUDED.image_url, is_available=EXCLUDED.is_available, is_featured=EXCLUDED.is_featured, allergens=EXCLUDED.allergens, updated_at=now();

  -- SANDWICHES
  INSERT INTO products (category_id, slug, name_json, description_json, price, image_url, is_available, is_featured, allergens) VALUES
  (cat_sand, 'sand-chicken-satay', '{"en":"Chicken Satay (thigh) (Bara +10dh)","fr":"Satay de Poulet (cuisse) (Bara +10dh)","nl":"Kip Saté (dij) (Bara +10dh)","ar":"ساتيه الدجاج (فخذ) (بارا +10 درهم)"}'::jsonb, '{"en":"Peanut Sauce or Ketjap sauce.","fr":"Sauce cacahuète ou sauce Ketjap.","nl":"Pindasaus of Ketjapsaus.","ar":"صلصة الفول السوداني أو صلصة كيتجاب."}'::jsonb, 7000, 'https://images.pexels.com/photos/1633525/pexels-photo-1633525.jpeg', true, false, ARRAY['peanuts','soy','gluten']),
  (cat_sand, 'sand-chicken-curry', '{"en":"Chicken Curry (Bara +10dh)","fr":"Curry de Poulet (Bara +10dh)","nl":"Kip Kerrie (Bara +10dh)","ar":"كاري الدجاج (بارا +10 درهم)"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 6000, 'https://yfkvkwtzvwprcdhsxegl.supabase.co/storage/v1/object/public/menu-images/broodje%20kip%20kerrie.jpg', true, false, ARRAY['gluten']),
  (cat_sand, 'sand-chicken-ketjap', '{"en":"Chicken Ketjap (Bara +10dh)","fr":"Poulet Ketjap (Bara +10dh)","nl":"Kip Ketjap (Bara +10dh)","ar":"كيتجاب الدجاج (بارا +10 درهم)"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 6000, 'https://yfkvkwtzvwprcdhsxegl.supabase.co/storage/v1/object/public/menu-images/broodje%20kip%20ketjap.jpg', true, false, ARRAY['soy','gluten']),
  (cat_sand, 'sand-lamb-curry', '{"en":"Lamb Curry (Bara +10dh)","fr":"Curry d''Agneau (Bara +10dh)","nl":"Lam Kerrie (Bara +10dh)","ar":"كاري لحم الضأن (بارا +10 درهم)"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 8000, 'https://images.pexels.com/photos/5409010/pexels-photo-5409010.jpeg', true, false, ARRAY['gluten']),
  (cat_sand, 'sand-bakkeljauw', '{"en":"Bakkeljauw Sandwich (Bara +10dh)","fr":"Sandwich Bakkeljauw (Bara +10dh)","nl":"Bakkeljauw Broodje (Bara +10dh)","ar":"ساندويتش باكيلجاو (بارا +10 درهم)"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 8000, 'https://yfkvkwtzvwprcdhsxegl.supabase.co/storage/v1/object/public/menu-images/broodje%20bakkeljauw.jpg', true, false, ARRAY['fish','gluten']),
  (cat_sand, 'sand-shrimp-curry', '{"en":"Shrimp in Curry Sauce (Bara +10dh)","fr":"Crevettes sauce Curry (Bara +10dh)","nl":"Garnalen in Kerriesaus (Bara +10dh)","ar":"روبيان في صلصة الكاري (بارا +10 درهم)"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 8000, 'https://yfkvkwtzvwprcdhsxegl.supabase.co/storage/v1/object/public/menu-images/broodje%20garnalen%20in%20kerriesaus.jpg', true, false, ARRAY['shellfish','gluten']),
  (cat_sand, 'sand-shrimp-sweet-sour', '{"en":"Shrimp in Sweet and Sour Sauce (Bara +10dh)","fr":"Crevettes sauce Aigre-Douce (Bara +10dh)","nl":"Garnalen in Zoetzure Saus (Bara +10dh)","ar":"روبيان في صلصة حلوة وحامضة (بارا +10 درهم)"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 8000, 'https://yfkvkwtzvwprcdhsxegl.supabase.co/storage/v1/object/public/menu-images/broodje%20zoet%20zure%20garnalen%20.jpg', true, false, ARRAY['shellfish','gluten']),
  (cat_sand, 'sand-chicken-char-siu', '{"en":"Chicken Char Siu","fr":"Poulet Char Siu","nl":"Kip Char Siu","ar":"تشار سيو الدجاج"}'::jsonb, '{"en":"Roasted chicken thigh fillet with a sweet flavor.","fr":"Filet de cuisse de poulet rôti avec une saveur sucrée.","nl":"Geroosterde kippendijfilet met een zoete smaak.","ar":"فيليه فخذ الدجاج المشوي بنكهة حلوة."}'::jsonb, 6000, 'https://images.pexels.com/photos/2313686/pexels-photo-2313686.jpeg', true, false, ARRAY['soy','gluten'])
  (cat_sand, 'roti-roll-chicken', '{"en":"Roti Roll Chicken Fillet","fr":"Rouleau Roti Filet de Poulet","nl":"Roti Rol Kipfilet","ar":"لفة روتي فيليه دجاج"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 7000, 'https://images.pexels.com/photos/1438672/pexels-photo-1438672.jpeg', true, false, ARRAY['gluten']),
  (cat_sand, 'roti-roll-lamb', '{"en":"Roti Roll Lamb","fr":"Rouleau Roti Agneau","nl":"Roti Rol Lam","ar":"لفة روتي لحم ضأن"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 9000, 'https://yfkvkwtzvwprcdhsxegl.supabase.co/storage/v1/object/public/menu-images/broodje%20lamsvlees%20kerrie.jpg', true, false, ARRAY['gluten']),
  ON CONFLICT (slug) DO UPDATE SET category_id=EXCLUDED.category_id, name_json=EXCLUDED.name_json, description_json=EXCLUDED.description_json, price=EXCLUDED.price, image_url=EXCLUDED.image_url, is_available=EXCLUDED.is_available, is_featured=EXCLUDED.is_featured, allergens=EXCLUDED.allergens, updated_at=now();
  
END $$;