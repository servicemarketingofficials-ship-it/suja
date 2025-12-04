/*
  # Add Kids Menu, Extras, Drinks and Desserts
  
  1. Products Added
    - Kids Menu (3 items)
    - Extras (15 items)
    - Surinamese Drinks (6 items)
    - Iced Matcha (2 items)
    - Soft Drinks (16 items)
    - Hot Drinks (8 items)
    - Mocktails (8 items)
    - Desserts (5 items)
*/

DO $$
DECLARE
  cat_kids UUID;
  cat_extra UUID;
  cat_surin UUID;
  cat_matcha UUID;
  cat_soft UUID;
  cat_hot UUID;
  cat_mock UUID;
  cat_dess UUID;
BEGIN
  SELECT id INTO cat_kids FROM categories WHERE slug = 'kids-menu';
  SELECT id INTO cat_extra FROM categories WHERE slug = 'extras';
  SELECT id INTO cat_surin FROM categories WHERE slug = 'surinamese-drinks';
  SELECT id INTO cat_matcha FROM categories WHERE slug = 'iced-matcha';
  SELECT id INTO cat_soft FROM categories WHERE slug = 'soft-drinks';
  SELECT id INTO cat_hot FROM categories WHERE slug = 'hot-drinks';
  SELECT id INTO cat_mock FROM categories WHERE slug = 'mocktails';
  SELECT id INTO cat_dess FROM categories WHERE slug = 'desserts-new';

  -- KIDS MENU
  INSERT INTO products (category_id, slug, name_json, description_json, price, image_url, is_available, is_featured, allergens) VALUES
  (cat_kids, 'kids-fries', '{"en":"Fries","fr":"Frites","nl":"Friet","ar":"بطاطس مقلية"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 2500, 'https://images.pexels.com/photos/1893556/pexels-photo-1893556.jpeg', true, false, ARRAY[]::text[]),
  (cat_kids, 'kids-chicken-nuggets', '{"en":"Chicken Nuggets (4 pieces)","fr":"Nuggets de Poulet (4 pièces)","nl":"Kipnuggets (4 stuks)","ar":"ناغتس الدجاج (4 قطع)"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 3500, 'https://images.pexels.com/photos/1633525/pexels-photo-1633525.jpeg', true, false, ARRAY['gluten']),
  (cat_kids, 'kids-mozzarella-sticks', '{"en":"Mozzarella Sticks (6 pieces)","fr":"Bâtonnets de Mozzarella (6 pièces)","nl":"Mozzarella Sticks (6 stuks)","ar":"أصابع الموتزاريلا (6 قطع)"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 3500, 'https://images.pexels.com/photos/1893556/pexels-photo-1893556.jpeg', true, false, ARRAY['dairy','gluten'])
  ON CONFLICT (slug) DO UPDATE SET category_id=EXCLUDED.category_id, name_json=EXCLUDED.name_json, description_json=EXCLUDED.description_json, price=EXCLUDED.price, image_url=EXCLUDED.image_url, is_available=EXCLUDED.is_available, is_featured=EXCLUDED.is_featured, allergens=EXCLUDED.allergens, updated_at=now();

  -- EXTRAS
  INSERT INTO products (category_id, slug, name_json, description_json, price, image_url, is_available, is_featured, allergens) VALUES
  (cat_extra, 'extra-white-rice', '{"en":"White Rice","fr":"Riz Blanc","nl":"Witte Rijst","ar":"أرز أبيض"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 4000, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, false, ARRAY[]::text[]),
  (cat_extra, 'extra-nasi-bami', '{"en":"Nasi/Bami","fr":"Nasi/Bami","nl":"Nasi/Bami","ar":"ناسي/بامي"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 5000, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, false, ARRAY[]::text[]),
  (cat_extra, 'extra-roti-plate', '{"en":"Roti Plate","fr":"Assiette Roti","nl":"Roti Bord","ar":"طبق روتي"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 3000, 'https://images.pexels.com/photos/1438672/pexels-photo-1438672.jpeg', true, false, ARRAY['gluten']),
  (cat_extra, 'extra-peanut-sauce', '{"en":"Peanut Sauce","fr":"Sauce Cacahuète","nl":"Pindasaus","ar":"صلصة الفول السوداني"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 2000, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, false, ARRAY['peanuts']),
  (cat_extra, 'extra-kroepoek', '{"en":"Kroepoek","fr":"Kroepoek","nl":"Kroepoek","ar":"كروبويك"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 2000, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, false, ARRAY['shellfish']),
  (cat_extra, 'extra-pickles', '{"en":"Pickles (cucumber and red onion)","fr":"Cornichons (concombre et oignon rouge)","nl":"Augurken (komkommer en rode ui)","ar":"مخللات (خيار وبصل أحمر)"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 2000, 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg', true, false, ARRAY[]::text[]),
  (cat_extra, 'extra-chicken', '{"en":"Chicken","fr":"Poulet","nl":"Kip","ar":"دجاج"}'::jsonb, '{"en":"Sate, curry fillet, ketjap fillet","fr":"Saté, filet curry, filet ketjap","nl":"Saté, kerrie filet, ketjap filet","ar":"ساتيه، فيليه كاري، فيليه كيتجاب"}'::jsonb, 6000, 'https://images.pexels.com/photos/1633525/pexels-photo-1633525.jpeg', true, false, ARRAY[]::text[]),
  (cat_extra, 'extra-lamb', '{"en":"Lamb","fr":"Agneau","nl":"Lam","ar":"لحم ضأن"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 8000, 'https://images.pexels.com/photos/6210959/pexels-photo-6210959.jpeg', true, false, ARRAY[]::text[]),
  (cat_extra, 'extra-shrimps', '{"en":"Shrimps","fr":"Crevettes","nl":"Garnalen","ar":"روبيان"}'::jsonb, '{"en":"Curry or Sweet & Sour","fr":"Curry ou Aigre-Douce","nl":"Kerrie of Zoetzuur","ar":"كاري أو حلو وحامض"}'::jsonb, 10000, 'https://images.pexels.com/photos/725991/pexels-photo-725991.jpeg', true, false, ARRAY['shellfish']),
  (cat_extra, 'extra-potato', '{"en":"Potato","fr":"Pomme de terre","nl":"Aardappel","ar":"بطاطس"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 3000, 'https://images.pexels.com/photos/1893556/pexels-photo-1893556.jpeg', true, false, ARRAY[]::text[]),
  (cat_extra, 'extra-warna-krupuk', '{"en":"Warna Krupuk (Colored prawn crackers)","fr":"Warna Krupuk (Crackers de crevettes colorés)","nl":"Warna Krupuk (Gekleurde kroepoek)","ar":"وارنا كروبوك (مقرمشات الروبيان الملونة)"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 3000, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, false, ARRAY['shellfish']),
  (cat_extra, 'extra-egg-curry', '{"en":"Egg Curry (1 piece)","fr":"Œuf Curry (1 pièce)","nl":"Ei Kerrie (1 stuk)","ar":"بيض بالكاري (قطعة واحدة)"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 2000, 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg', true, false, ARRAY['egg']),
  (cat_extra, 'extra-madame-jeanette', '{"en":"Madame Jeanette","fr":"Madame Jeanette","nl":"Madame Jeanette","ar":"مدام جانيت"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 1000, 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg', true, false, ARRAY[]::text[]),
  (cat_extra, 'extra-green-beans', '{"en":"Green Beans","fr":"Haricots Verts","nl":"Sperziebonen","ar":"فاصوليا خضراء"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 2000, 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg', true, false, ARRAY[]::text[]),
  (cat_extra, 'extra-syrup', '{"en":"Syrup","fr":"Sirop","nl":"Siroop","ar":"شراب"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 1000, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, false, ARRAY[]::text[])
  ON CONFLICT (slug) DO UPDATE SET category_id=EXCLUDED.category_id, name_json=EXCLUDED.name_json, description_json=EXCLUDED.description_json, price=EXCLUDED.price, image_url=EXCLUDED.image_url, is_available=EXCLUDED.is_available, is_featured=EXCLUDED.is_featured, allergens=EXCLUDED.allergens, updated_at=now();

  -- SURINAMESE DRINKS
  INSERT INTO products (category_id, slug, name_json, description_json, price, image_url, is_available, is_featured, allergens) VALUES
  (cat_surin, 'drink-dawet', '{"en":"Dawet (sweet coconut drink)","fr":"Dawet (boisson sucrée à la noix de coco)","nl":"Dawet (zoete kokos drank)","ar":"داويت (مشروب جوز الهند الحلو)"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 5000, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, false, ARRAY[]::text[]),
  (cat_surin, 'drink-markeesa', '{"en":"Markeesa (passion fruit drink)","fr":"Markeesa (boisson fruit de la passion)","nl":"Markeesa (passievrucht drank)","ar":"ماركيسا (مشروب فاكهة العاطفة)"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 8000, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, false, ARRAY[]::text[]),
  (cat_surin, 'drink-susu-syrup', '{"en":"Susu Syrup","fr":"Susu Syrup","nl":"Susu Siroop","ar":"شراب سوسو"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 6000, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, false, ARRAY[]::text[]),
  (cat_surin, 'drink-surinamese-kola', '{"en":"Surinamese Kola Syrup","fr":"Sirop de Kola Surinamais","nl":"Surinaamse Kola Siroop","ar":"شراب كولا سورينامي"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 6000, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, false, ARRAY[]::text[]),
  (cat_surin, 'drink-fernandes', '{"en":"Fernandes (blue, green, yellow, red)","fr":"Fernandes (bleu, vert, jaune, rouge)","nl":"Fernandes (blauw, groen, geel, rood)","ar":"فرنانديز (أزرق، أخضر، أصفر، أحمر)"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 5000, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, false, ARRAY[]::text[]),
  (cat_surin, 'drink-pineapple-stroop', '{"en":"Pineapple Stroop","fr":"Sirop d''Ananas","nl":"Ananas Siroop","ar":"شراب الأناناس"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 6000, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, false, ARRAY[]::text[])
  ON CONFLICT (slug) DO UPDATE SET category_id=EXCLUDED.category_id, name_json=EXCLUDED.name_json, description_json=EXCLUDED.description_json, price=EXCLUDED.price, image_url=EXCLUDED.image_url, is_available=EXCLUDED.is_available, is_featured=EXCLUDED.is_featured, allergens=EXCLUDED.allergens, updated_at=now();

  -- ICED MATCHA
  INSERT INTO products (category_id, slug, name_json, description_json, price, image_url, is_available, is_featured, allergens) VALUES
  (cat_matcha, 'matcha-plain', '{"en":"Matcha","fr":"Matcha","nl":"Matcha","ar":"ماتشا"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 6000, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, false, ARRAY[]::text[]),
  (cat_matcha, 'matcha-flavored', '{"en":"Matcha (flavored)","fr":"Matcha (aromatisé)","nl":"Matcha (gearomatiseerd)","ar":"ماتشا (منكه)"}'::jsonb, '{"en":"Passion fruit, mango, strawberry and cherry.","fr":"Fruit de la passion, mangue, fraise et cerise.","nl":"Passievrucht, mango, aardbei en kers.","ar":"فاكهة العاطفة، مانجو، فراولة وكرز."}'::jsonb, 7000, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, true, ARRAY[]::text[])
  ON CONFLICT (slug) DO UPDATE SET category_id=EXCLUDED.category_id, name_json=EXCLUDED.name_json, description_json=EXCLUDED.description_json, price=EXCLUDED.price, image_url=EXCLUDED.image_url, is_available=EXCLUDED.is_available, is_featured=EXCLUDED.is_featured, allergens=EXCLUDED.allergens, updated_at=now();

  -- SOFT DRINKS
  INSERT INTO products (category_id, slug, name_json, description_json, price, image_url, is_available, is_featured, allergens) VALUES
  (cat_soft, 'soft-coca-cola', '{"en":"Coca-Cola","fr":"Coca-Cola","nl":"Coca-Cola","ar":"كوكا كولا"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 2500, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, false, ARRAY[]::text[]),
  (cat_soft, 'soft-coca-cola-zero', '{"en":"Coca-Cola Zero","fr":"Coca-Cola Zéro","nl":"Coca-Cola Zero","ar":"كوكا كولا زيرو"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 2500, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, false, ARRAY[]::text[]),
  (cat_soft, 'soft-hawaii', '{"en":"Hawaii","fr":"Hawaii","nl":"Hawaii","ar":"هاواي"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 2500, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, false, ARRAY[]::text[]),
  (cat_soft, 'soft-poms', '{"en":"Poms","fr":"Poms","nl":"Poms","ar":"بومس"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 2500, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, false, ARRAY[]::text[]),
  (cat_soft, 'soft-fanta-lemon', '{"en":"Fanta Lemon","fr":"Fanta Citron","nl":"Fanta Citroen","ar":"فانتا ليمون"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 2500, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, false, ARRAY[]::text[]),
  (cat_soft, 'soft-schweppes-tonic', '{"en":"Schweppes Tonic","fr":"Schweppes Tonic","nl":"Schweppes Tonic","ar":"شويبس تونيك"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 2500, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, false, ARRAY[]::text[]),
  (cat_soft, 'soft-sprite', '{"en":"Sprite","fr":"Sprite","nl":"Sprite","ar":"سبرايت"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 2500, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, false, ARRAY[]::text[]),
  (cat_soft, 'soft-oasis', '{"en":"Oasis Tropical / Raspberry","fr":"Oasis Tropical / Framboise","nl":"Oasis Tropical / Framboos","ar":"واحة استوائية / توت"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 3000, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, false, ARRAY[]::text[]),
  (cat_soft, 'soft-sidi-ali-05l', '{"en":"Sidi Ali Water 0.5L","fr":"Eau Sidi Ali 0.5L","nl":"Sidi Ali Water 0.5L","ar":"ماء سيدي علي 0.5 لتر"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 2000, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, false, ARRAY[]::text[]),
  (cat_soft, 'soft-oulmes', '{"en":"Oulmes","fr":"Oulmès","nl":"Oulmes","ar":"أولمس"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 2000, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, false, ARRAY[]::text[]),
  (cat_soft, 'soft-sidi-ali-075l', '{"en":"Sidi Ali Water / Oulmes 0.75L","fr":"Eau Sidi Ali / Oulmès 0.75L","nl":"Sidi Ali Water / Oulmes 0.75L","ar":"ماء سيدي علي / أولمس 0.75 لتر"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 4000, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, false, ARRAY[]::text[]),
  (cat_soft, 'soft-ice-tea-original', '{"en":"Ice-Tea Original","fr":"Ice-Tea Original","nl":"Ice-Tea Original","ar":"آيس تي أصلي"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 4000, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, false, ARRAY[]::text[]),
  (cat_soft, 'soft-ice-tea-homemade', '{"en":"Ice-Tea Homemade","fr":"Ice-Tea Maison","nl":"Ice-Tea Huisgemaakt","ar":"آيس تي منزلي"}'::jsonb, '{"en":"Peach, lemon, red fruit, mango pineapple","fr":"Pêche, citron, fruits rouges, ananas mangue","nl":"Perzik, citroen, rood fruit, mango ananas","ar":"خوخ، ليمون، فاكهة حمراء، مانجو أناناس"}'::jsonb, 4000, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, false, ARRAY[]::text[]),
  (cat_soft, 'soft-red-bull', '{"en":"Red Bull","fr":"Red Bull","nl":"Red Bull","ar":"ريد بول"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 4000, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, false, ARRAY[]::text[]),
  (cat_soft, 'soft-aa-drink', '{"en":"AA Drink","fr":"AA Drink","nl":"AA Drink","ar":"إيه إيه درينك"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 4000, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, false, ARRAY[]::text[])
  ON CONFLICT (slug) DO UPDATE SET category_id=EXCLUDED.category_id, name_json=EXCLUDED.name_json, description_json=EXCLUDED.description_json, price=EXCLUDED.price, image_url=EXCLUDED.image_url, is_available=EXCLUDED.is_available, is_featured=EXCLUDED.is_featured, allergens=EXCLUDED.allergens, updated_at=now();

  -- HOT DRINKS
  INSERT INTO products (category_id, slug, name_json, description_json, price, image_url, is_available, is_featured, allergens) VALUES
  (cat_hot, 'hot-coffee', '{"en":"Coffee","fr":"Café","nl":"Koffie","ar":"قهوة"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 2500, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, false, ARRAY[]::text[]),
  (cat_hot, 'hot-espresso', '{"en":"Espresso","fr":"Espresso","nl":"Espresso","ar":"إسبريسو"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 2500, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, false, ARRAY[]::text[]),
  (cat_hot, 'hot-double-espresso', '{"en":"Double Espresso","fr":"Double Espresso","nl":"Dubbele Espresso","ar":"إسبريسو مزدوج"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 3500, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, false, ARRAY[]::text[]),
  (cat_hot, 'hot-latte-macchiato', '{"en":"Latte Macchiato","fr":"Latte Macchiato","nl":"Latte Macchiato","ar":"لاتيه ماكياتو"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 3500, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, false, ARRAY['dairy']),
  (cat_hot, 'hot-cappuccino', '{"en":"Cappuccino","fr":"Cappuccino","nl":"Cappuccino","ar":"كابتشينو"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 3500, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, false, ARRAY['dairy']),
  (cat_hot, 'hot-americano', '{"en":"Americano","fr":"Americano","nl":"Americano","ar":"أمريكانو"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 3000, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, false, ARRAY[]::text[]),
  (cat_hot, 'hot-chocolate', '{"en":"Hot Chocolate","fr":"Chocolat Chaud","nl":"Warme Chocolademelk","ar":"شوكولاتة ساخنة"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 3500, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, false, ARRAY['dairy']),
  (cat_hot, 'hot-tea', '{"en":"Tea (flavor of your choice)","fr":"Thé (parfum au choix)","nl":"Thee (smaak naar keuze)","ar":"شاي (نكهة من اختيارك)"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 2500, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, false, ARRAY[]::text[])
  ON CONFLICT (slug) DO UPDATE SET category_id=EXCLUDED.category_id, name_json=EXCLUDED.name_json, description_json=EXCLUDED.description_json, price=EXCLUDED.price, image_url=EXCLUDED.image_url, is_available=EXCLUDED.is_available, is_featured=EXCLUDED.is_featured, allergens=EXCLUDED.allergens, updated_at=now();

  -- MOCKTAILS
  INSERT INTO products (category_id, slug, name_json, description_json, price, image_url, is_available, is_featured, allergens) VALUES
  (cat_mock, 'mocktail-pina-colada', '{"en":"Pina Colada","fr":"Pina Colada","nl":"Pina Colada","ar":"بينا كولادا"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 3000, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, false, ARRAY[]::text[]),
  (cat_mock, 'mocktail-virgin-mojito', '{"en":"Virgin Mojito / Mojito Red Fruit","fr":"Mojito Virgin / Mojito Fruits Rouges","nl":"Virgin Mojito / Mojito Rood Fruit","ar":"موهيتو فيرجن / موهيتو فاكهة حمراء"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 8000, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, false, ARRAY[]::text[]),
  (cat_mock, 'mocktail-star-martini', '{"en":"Star Martini","fr":"Star Martini","nl":"Star Martini","ar":"ستار مارتيني"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 8000, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, false, ARRAY[]::text[]),
  (cat_mock, 'mocktail-sunrise', '{"en":"Sunrise","fr":"Sunrise","nl":"Sunrise","ar":"صن رايز"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 7000, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, false, ARRAY[]::text[]),
  (cat_mock, 'mocktail-tropical-breeze', '{"en":"Tropical Breeze","fr":"Brise Tropicale","nl":"Tropical Breeze","ar":"نسيم استوائي"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 7000, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, false, ARRAY[]::text[]),
  (cat_mock, 'mocktail-mojito-passion', '{"en":"Mojito Passionfruit","fr":"Mojito Fruit de la Passion","nl":"Mojito Passievrucht","ar":"موهيتو فاكهة العاطفة"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 9000, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, false, ARRAY[]::text[]),
  (cat_mock, 'mocktail-suja', '{"en":"SUJA","fr":"SUJA","nl":"SUJA","ar":"سوجا"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 9000, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, true, ARRAY[]::text[]),
  (cat_mock, 'mocktail-sranang-switie', '{"en":"Sranang Switie","fr":"Sranang Switie","nl":"Sranang Switie","ar":"سرانانج سويتي"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 8000, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, false, ARRAY[]::text[]),
  (cat_mock, 'mocktail-blue-sranang', '{"en":"Blue Sranang","fr":"Blue Sranang","nl":"Blue Sranang","ar":"سرانانج أزرق"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 8000, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, false, ARRAY[]::text[])
  ON CONFLICT (slug) DO UPDATE SET category_id=EXCLUDED.category_id, name_json=EXCLUDED.name_json, description_json=EXCLUDED.description_json, price=EXCLUDED.price, image_url=EXCLUDED.image_url, is_available=EXCLUDED.is_available, is_featured=EXCLUDED.is_featured, allergens=EXCLUDED.allergens, updated_at=now();

  -- DESSERTS
  INSERT INTO products (category_id, slug, name_json, description_json, price, image_url, is_available, is_featured, allergens) VALUES
  (cat_dess, 'dessert-tiramisu-lotus', '{"en":"Tiramisu Lotus","fr":"Tiramisu Lotus","nl":"Tiramisu Lotus","ar":"تيراميسو لوتس"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 6000, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, true, ARRAY['dairy','egg','gluten']),
  (cat_dess, 'dessert-pandan-cake', '{"en":"Pandan Cake","fr":"Gâteau Pandan","nl":"Pandan Cake","ar":"كعكة الباندان"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 4000, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, false, ARRAY['egg','gluten']),
  (cat_dess, 'dessert-san-sebastian', '{"en":"San Sebastian","fr":"San Sebastian","nl":"San Sebastian","ar":"سان سيباستيان"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 6000, 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg', true, false, ARRAY['dairy','egg']),
  (cat_dess, 'dessert-fruit-platter-2p', '{"en":"Fruit Platter (2 persons)","fr":"Plateau de Fruits (2 personnes)","nl":"Fruitschaal (2 personen)","ar":"طبق فواكه (شخصان)"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 15000, 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg', true, false, ARRAY[]::text[]),
  (cat_dess, 'dessert-fruit-platter-4p', '{"en":"Fruit Platter (4 persons)","fr":"Plateau de Fruits (4 personnes)","nl":"Fruitschaal (4 personen)","ar":"طبق فواكه (4 أشخاص)"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 25000, 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg', true, false, ARRAY[]::text[])
  ON CONFLICT (slug) DO UPDATE SET category_id=EXCLUDED.category_id, name_json=EXCLUDED.name_json, description_json=EXCLUDED.description_json, price=EXCLUDED.price, image_url=EXCLUDED.image_url, is_available=EXCLUDED.is_available, is_featured=EXCLUDED.is_featured, allergens=EXCLUDED.allergens, updated_at=now();

END $$;