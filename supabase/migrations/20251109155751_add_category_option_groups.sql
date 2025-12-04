/*
  # Add Category Option Groups
  
  1. Schema Changes
    - Add option_group_json to categories table
    - Add selected_option to order_items table
    
  2. Data
    - Add "Choice of" option group to Main Dishes category
*/

-- Add option_group_json column to categories
ALTER TABLE categories 
ADD COLUMN IF NOT EXISTS option_group_json jsonb DEFAULT NULL;

-- Add selected_option column to order_items
ALTER TABLE order_items 
ADD COLUMN IF NOT EXISTS selected_option text DEFAULT NULL;

-- Add section note column to categories
ALTER TABLE categories
ADD COLUMN IF NOT EXISTS section_note_json jsonb DEFAULT NULL;

-- Update Main Dishes with option group
UPDATE categories 
SET 
  option_group_json = '{
    "en": {
      "title": "Choice of",
      "required": true,
      "options": [
        {"value": "white_rice", "label": "White Rice"},
        {"value": "nasi", "label": "Nasi"},
        {"value": "bami", "label": "Bami"}
      ]
    },
    "fr": {
      "title": "Choix de",
      "required": true,
      "options": [
        {"value": "white_rice", "label": "Riz Blanc"},
        {"value": "nasi", "label": "Nasi"},
        {"value": "bami", "label": "Bami"}
      ]
    },
    "nl": {
      "title": "Keuze uit",
      "required": true,
      "options": [
        {"value": "white_rice", "label": "Witte Rijst"},
        {"value": "nasi", "label": "Nasi"},
        {"value": "bami", "label": "Bami"}
      ]
    },
    "ar": {
      "title": "اختيار من",
      "required": true,
      "options": [
        {"value": "white_rice", "label": "أرز أبيض"},
        {"value": "nasi", "label": "ناسي"},
        {"value": "bami", "label": "بامي"}
      ]
    }
  }'::jsonb,
  section_note_json = '{
    "en": "Choice of white rice, nasi or bami. All dishes are served with pickles.",
    "fr": "Au choix riz blanc, nasi ou bami. Tous les plats sont servis avec des cornichons.",
    "nl": "Keuze uit witte rijst, nasi of bami. Alle gerechten worden geserveerd met augurken.",
    "ar": "اختيار من الأرز الأبيض أو ناسي أو بامي. جميع الأطباق تقدم مع المخللات."
  }'::jsonb
WHERE slug = 'main-dishes';

-- Update Roti Dishes with section note
UPDATE categories 
SET section_note_json = '{
  "en": "Curry Masala dish with potatoes, vegetables, egg, and a roti flatbread.",
  "fr": "Plat de curry Masala avec pommes de terre, légumes, œuf et pain plat roti.",
  "nl": "Curry Masala gerecht met aardappelen, groenten, ei en een roti flatbread.",
  "ar": "طبق كاري ماسالا مع البطاطس والخضار والبيض وخبز روتي المسطح."
}'::jsonb
WHERE slug = 'roti-dishes';

-- Update Fresh Juices with section note
UPDATE categories 
SET section_note_json = '{
  "en": "Some fruits are seasonal.",
  "fr": "Certains fruits sont saisonniers.",
  "nl": "Sommige vruchten zijn seizoensgebonden.",
  "ar": "بعض الفواكه موسمية."
}'::jsonb
WHERE slug = 'fresh-juices';