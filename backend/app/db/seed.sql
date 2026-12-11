-- ============================================================
-- Demo seed: 15 items with realistic wear history
-- Replace 'YOUR-DEMO-USER-UUID' with real auth.users id
-- ============================================================

insert into public.wardrobe_items (user_id, name, category, color, season, last_worn_at)
values
  ('YOUR-DEMO-USER-UUID', 'Olive Overshirt',     'outerwear', 'olive',    'fall',   now() - interval '180 days'),
  ('YOUR-DEMO-USER-UUID', 'Cream Linen Shirt',   'top',       'cream',    'summer', now() - interval '150 days'),
  ('YOUR-DEMO-USER-UUID', 'Black Wool Trousers', 'bottom',    'black',    'winter', now() - interval '140 days'),
  ('YOUR-DEMO-USER-UUID', 'Navy Blazer',         'outerwear', 'navy',     'all',    now() - interval '120 days'),
  ('YOUR-DEMO-USER-UUID', 'White Sneakers',      'shoes',     'white',    'all',    now() - interval '3 days'),
  ('YOUR-DEMO-USER-UUID', 'Grey Hoodie',         'top',       'grey',     'fall',   now() - interval '2 days'),
  ('YOUR-DEMO-USER-UUID', 'Blue Jeans',          'bottom',    'blue',     'all',    now() - interval '1 day'),
  ('YOUR-DEMO-USER-UUID', 'Burgundy Knit',       'top',       'burgundy', 'winter', now() - interval '210 days'),
  ('YOUR-DEMO-USER-UUID', 'Tan Chinos',          'bottom',    'tan',      'summer', now() - interval '95 days'),
  ('YOUR-DEMO-USER-UUID', 'Leather Boots',       'shoes',     'brown',    'winter', now() - interval '60 days'),
  ('YOUR-DEMO-USER-UUID', 'Striped Tee',         'top',       'striped',  'summer', now() - interval '45 days'),
  ('YOUR-DEMO-USER-UUID', 'Denim Jacket',        'outerwear', 'blue',     'fall',   now() - interval '30 days'),
  ('YOUR-DEMO-USER-UUID', 'Black Belt',          'accessory', 'black',    'all',    now() - interval '200 days'),
  ('YOUR-DEMO-USER-UUID', 'Silk Scarf',          'accessory', 'patterned','all',    null),
  ('YOUR-DEMO-USER-UUID', 'Corduroy Pants',      'bottom',    'brown',    'winter', null);
