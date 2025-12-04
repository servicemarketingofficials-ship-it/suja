/*
  # Add Fresh Juices and Update Mocktails
  
  1. New Category
    - Fresh Juices with section note
    
  2. Products Added
    - 12 Fresh Juice items
    
  3. Updates
    - Mocktails descriptions updated with detailed info
*/

-- Add Fresh Juices category
INSERT INTO categories (slug, name_json, sort_order)
VALUES ('fresh-juices', '{"en": "Fresh Juices", "fr": "Jus Frais", "nl": "Verse Sappen", "ar": "عصائر طازجة"}'::jsonb, 13)
ON CONFLICT (slug) DO UPDATE SET name_json = EXCLUDED.name_json;

-- Update Mocktails sort order
UPDATE categories SET sort_order = 14 WHERE slug = 'mocktails';
UPDATE categories SET sort_order = 15 WHERE slug = 'desserts-new';

DO $$
DECLARE
  cat_juice UUID;
  cat_mock UUID;
BEGIN
  SELECT id INTO cat_juice FROM categories WHERE slug = 'fresh-juices';
  SELECT id INTO cat_mock FROM categories WHERE slug = 'mocktails';

  -- FRESH JUICES
  INSERT INTO products (category_id, slug, name_json, description_json, price, image_url, is_available, is_featured, allergens) VALUES
  (cat_juice, 'juice-ananas', '{"en":"Ananas","fr":"Ananas","nl":"Ananas","ar":"أناناس"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 6000, 'https://images.pexels.com/photos/1435904/pexels-photo-1435904.jpeg', true, false, ARRAY[]::text[]),
  (cat_juice, 'juice-orange', '{"en":"Jus d''orange","fr":"Jus d''orange","nl":"Sinaasappelsap","ar":"عصير برتقال"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 6000, 'https://images.pexels.com/photos/1435904/pexels-photo-1435904.jpeg', true, false, ARRAY[]::text[]),
  (cat_juice, 'juice-apple', '{"en":"Apple","fr":"Pomme","nl":"Appel","ar":"تفاح"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 6000, 'https://images.pexels.com/photos/1435904/pexels-photo-1435904.jpeg', true, false, ARRAY[]::text[]),
  (cat_juice, 'juice-banana', '{"en":"Banana","fr":"Banane","nl":"Banaan","ar":"موز"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 6000, 'https://images.pexels.com/photos/1435904/pexels-photo-1435904.jpeg', true, false, ARRAY[]::text[]),
  (cat_juice, 'juice-avocado', '{"en":"Avocado","fr":"Avocat","nl":"Avocado","ar":"أفوكادو"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 6000, 'https://images.pexels.com/photos/1435904/pexels-photo-1435904.jpeg', true, false, ARRAY[]::text[]),
  (cat_juice, 'juice-mango', '{"en":"Mango","fr":"Mangue","nl":"Mango","ar":"مانجو"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 6000, 'https://images.pexels.com/photos/1435904/pexels-photo-1435904.jpeg', true, false, ARRAY[]::text[]),
  (cat_juice, 'juice-citron', '{"en":"Citron","fr":"Citron","nl":"Citroen","ar":"ليمون"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 6000, 'https://images.pexels.com/photos/1435904/pexels-photo-1435904.jpeg', true, false, ARRAY[]::text[]),
  (cat_juice, 'juice-dragonfruit', '{"en":"Dragonfruit","fr":"Fruit du Dragon","nl":"Drakenfruit","ar":"فاكهة التنين"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 6000, 'https://images.pexels.com/photos/1435904/pexels-photo-1435904.jpeg', true, false, ARRAY[]::text[]),
  (cat_juice, 'juice-peach', '{"en":"Peach","fr":"Pêche","nl":"Perzik","ar":"خوخ"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 6000, 'https://images.pexels.com/photos/1435904/pexels-photo-1435904.jpeg', true, false, ARRAY[]::text[]),
  (cat_juice, 'juice-watermelon', '{"en":"Watermelon","fr":"Pastèque","nl":"Watermeloen","ar":"بطيخ"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 6000, 'https://images.pexels.com/photos/1435904/pexels-photo-1435904.jpeg', true, false, ARRAY[]::text[]),
  (cat_juice, 'juice-strawberry', '{"en":"Strawberry","fr":"Fraise","nl":"Aardbei","ar":"فراولة"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 6000, 'https://images.pexels.com/photos/1435904/pexels-photo-1435904.jpeg', true, false, ARRAY[]::text[]),
  (cat_juice, 'juice-mix', '{"en":"Mixjuice","fr":"Jus Mixte","nl":"Mix Sap","ar":"عصير مشكل"}'::jsonb, '{"en":"","fr":"","nl":"","ar":""}'::jsonb, 7000, 'https://images.pexels.com/photos/1435904/pexels-photo-1435904.jpeg', true, false, ARRAY[]::text[])
  ON CONFLICT (slug) DO UPDATE SET category_id=EXCLUDED.category_id, name_json=EXCLUDED.name_json, description_json=EXCLUDED.description_json, price=EXCLUDED.price, is_available=EXCLUDED.is_available;

  -- UPDATE MOCKTAILS WITH DETAILED DESCRIPTIONS
  UPDATE products SET description_json = '{"en":"A refreshing mix of pineapple juice, coconut milk and coconut water, topped with a slice of pineapple.","fr":"Un mélange rafraîchissant de jus d''ananas, lait de coco et eau de coco, garni d''une tranche d''ananas.","nl":"Een verfrissende mix van ananassap, kokosmelk en kokoswater, getopt met een schijfje ananas.","ar":"مزيج منعش من عصير الأناناس وحليب جوز الهند وماء جوز الهند، مزين بشريحة أناناس."}'::jsonb WHERE slug = 'mocktail-pina-colada';
  
  UPDATE products SET description_json = '{"en":"A sparkling combination of coconut water, lime juice, cane sugar syrup and mint, served with ice and mint.","fr":"Une combinaison pétillante d''eau de coco, jus de citron vert, sirop de sucre de canne et menthe, servie avec glace et menthe.","nl":"Een sprankelende combinatie van kokoswater, limoensap, rietsuikersiroop en munt, geserveerd met ijs en munt.","ar":"مزيج فوار من ماء جوز الهند وعصير الليمون وشراب سكر القصب والنعناع، يقدم مع الثلج والنعناع."}'::jsonb WHERE slug = 'mocktail-virgin-mojito';
  
  UPDATE products SET description_json = '{"en":"An exotic blend of passion fruit juice, pineapple juice, lime juice and vanilla syrup, garnished with fresh passion fruit.","fr":"Un mélange exotique de jus de fruit de la passion, jus d''ananas, jus de citron vert et sirop de vanille, garni de fruit de la passion frais.","nl":"Een exotische mix van passievruchtensap, ananassap, limoensap en vanillesiroop, gegarneerd met verse passievrucht.","ar":"مزيج استوائي من عصير فاكهة العاطفة وعصير الأناناس وعصير الليمون وشراب الفانيليا، مزين بفاكهة العاطفة الطازجة."}'::jsonb WHERE slug = 'mocktail-star-martini';
  
  UPDATE products SET description_json = '{"en":"A colorful mix of pineapple juice, orange juice and a hint of grenadine, decorated with an orange slice and cherry.","fr":"Un mélange coloré de jus d''ananas, jus d''orange et une touche de grenadine, décoré d''une tranche d''orange et cerise.","nl":"Een kleurrijke mix van ananassap, sinaasappelsap en een vleugje grenadine, versierd met een sinaasappelschijf en kers.","ar":"مزيج ملون من عصير الأناناس وعصير البرتقال ولمسة من الغرينادين، مزين بشريحة برتقال وكرز."}'::jsonb WHERE slug = 'mocktail-sunrise';
  
  UPDATE products SET description_json = '{"en":"A refreshing mocktail of coconut water, mango juice and lime juice, served with mint.","fr":"Un mocktail rafraîchissant d''eau de coco, jus de mangue et jus de citron vert, servi avec menthe.","nl":"Een verfrissende mocktail van kokoswater, mangosap en limoensap, geserveerd met munt.","ar":"موكتيل منعش من ماء جوز الهند وعصير المانجو وعصير الليمون، يقدم مع النعناع."}'::jsonb WHERE slug = 'mocktail-tropical-breeze';
  
  UPDATE products SET description_json = '{"en":"A tempting combination of passion fruit juice, lemon juice, ginger, mint, tres leches and Red Bull.","fr":"Une combinaison tentante de jus de fruit de la passion, jus de citron, gingembre, menthe, tres leches et Red Bull.","nl":"Een verleidelijke combinatie van passievruchtensap, citroensap, gember, munt, tres leches en Red Bull.","ar":"مزيج مغري من عصير فاكهة العاطفة وعصير الليمون والزنجبيل والنعناع وتريس ليتشس وريد بول."}'::jsonb WHERE slug = 'mocktail-mojito-passion';
  
  UPDATE products SET description_json = '{"en":"A perfect mix of raspberry, ginger, blueberry, lime and a touch of strawberry syrup. Refreshing, fruity and alcohol-free!","fr":"Un mélange parfait de framboise, gingembre, myrtille, citron vert et une touche de sirop de fraise. Rafraîchissant, fruité et sans alcool!","nl":"Een perfecte mix van framboos, gember, bosbes, limoen en een vleugje aardbeisiroop. Verfrissend, fruitig en alcoholvrij!","ar":"مزيج مثالي من التوت والزنجبيل والتوت الأزرق والليمون ولمسة من شراب الفراولة. منعش، فواكه وخالي من الكحول!"}'::jsonb WHERE slug = 'mocktail-suja';
  
  UPDATE products SET description_json = '{"en":"The refreshing taste of lime and the sweet notes of raspberry are complemented by the subtle spiciness of tarragon and the sweetness of lychee syrup.","fr":"Le goût rafraîchissant du citron vert et les notes sucrées de framboise sont complétés par le piquant subtil de l''estragon et la douceur du sirop de litchi.","nl":"De verfrissende smaak van limoen en de zoete tonen van framboos worden aangevuld door de subtiele pittigheid van dragon en de zoetheid van lychee siroop.","ar":"الطعم المنعش لليمون والنوتات الحلوة للتوت تكملها التوابل الخفيفة للطرخون وحلاوة شراب الليتشي."}'::jsonb WHERE slug = 'mocktail-sranang-switie';
  
  UPDATE products SET description_json = '{"en":"The vibrant taste of lime and the tropical sweetness of pineapple are beautifully combined with the surprising depth of Blue Curacao.","fr":"Le goût vibrant du citron vert et la douceur tropicale de l''ananas sont magnifiquement combinés avec la profondeur surprenante du Blue Curaçao.","nl":"De levendige smaak van limoen en de tropische zoetheid van ananas zijn prachtig gecombineerd met de verrassende diepte van Blue Curaçao.","ar":"الطعم النابض بالحياة لليمون والحلاوة الاستوائية للأناناس يتم دمجهما بشكل جميل مع العمق المفاجئ لبلو كوراساو."}'::jsonb WHERE slug = 'mocktail-blue-sranang';

END $$;