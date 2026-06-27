-- HawkerHub seed data: real Singapore hawker centres.
-- This data is publicly available and does not require permission to republish.

insert into hawker_centres (name, slug, address, lat, lng, description, opening_hours) values
('Maxwell Food Centre', 'maxwell', '1 Kadayanallur St, Singapore 069184', 1.28036, 103.84485,
  'Iconic CBD hawker centre, home to Tian Tian Hainanese Chicken Rice.',
  '{"mon":"8am-10pm","tue":"8am-10pm","wed":"8am-10pm","thu":"8am-10pm","fri":"8am-10pm","sat":"8am-10pm","sun":"8am-10pm"}'),
('Lau Pa Sat', 'lau-pa-sat', '18 Raffles Quay, Singapore 048582', 1.28069, 103.85047,
  'Historic Victorian cast-iron market, famous for its evening satay street.',
  '{"mon":"24 hours","tue":"24 hours","wed":"24 hours","thu":"24 hours","fri":"24 hours","sat":"24 hours","sun":"24 hours"}'),
('Old Airport Road Food Centre', 'old-airport-road', '51 Old Airport Rd, Singapore 390051', 1.30817, 103.88579,
  'A foodie pilgrimage site with over 150 stalls.',
  '{"mon":"6am-12am","tue":"6am-12am","wed":"6am-12am","thu":"6am-12am","fri":"6am-12am","sat":"6am-12am","sun":"6am-12am"}'),
('Tiong Bahru Market', 'tiong-bahru', '30 Seng Poh Rd, Singapore 168898', 1.28491, 103.83198,
  'Beloved neighbourhood market in the heart of Tiong Bahru.',
  '{"mon":"6am-2pm","tue":"6am-8pm","wed":"6am-8pm","thu":"6am-8pm","fri":"6am-8pm","sat":"6am-8pm","sun":"6am-8pm"}'),
('Newton Food Centre', 'newton', '500 Clemenceau Ave North, Singapore 229495', 1.31177, 103.83968,
  'Tourist-friendly centre famous for BBQ seafood and satay.',
  '{"mon":"12pm-2am","tue":"12pm-2am","wed":"12pm-2am","thu":"12pm-2am","fri":"12pm-2am","sat":"12pm-2am","sun":"12pm-2am"}'),
('Adam Road Food Centre', 'adam-road', '2 Adam Rd, Singapore 289876', 1.32556, 103.81389,
  'Round-the-clock favourite for nasi lemak and mee rebus.',
  '{"mon":"24 hours","tue":"24 hours","wed":"24 hours","thu":"24 hours","fri":"24 hours","sat":"24 hours","sun":"24 hours"}'),
('Chomp Chomp Food Centre', 'chomp-chomp', '20 Kensington Park Rd, Singapore 557269', 1.36430, 103.86517,
  'Serangoon Gardens institution best known for its supper crowd.',
  '{"mon":"5pm-12am","tue":"5pm-12am","wed":"5pm-12am","thu":"5pm-12am","fri":"5pm-12am","sat":"5pm-12am","sun":"5pm-12am"}'),
('Geylang Serai Market', 'geylang-serai', '1 Geylang Serai, Singapore 402001', 1.31693, 103.89773,
  'The cultural heart of Singapore Malay cuisine.',
  '{"mon":"8am-10pm","tue":"8am-10pm","wed":"8am-10pm","thu":"8am-10pm","fri":"8am-10pm","sat":"8am-10pm","sun":"8am-10pm"}');

-- A few demo stalls at Maxwell so the directory is not empty on first run.
with maxwell as (select id from hawker_centres where slug = 'maxwell' limit 1)
insert into stalls (centre_id, name, slug, cuisine_type, unit_number, description, is_open, is_accepting_orders, avg_prep_minutes)
select maxwell.id, v.name, v.slug, v.cuisine_type, v.unit_number, v.description, true, true, v.avg_prep
from maxwell, (values
  ('Tian Tian Hainanese Chicken Rice', 'tian-tian-chicken-rice', 'chinese', '#01-10', 'The legendary chicken rice queue, now on your phone.', 8),
  ('Maxwell Fuzhou Oyster Cake', 'fuzhou-oyster-cake', 'chinese', '#01-05', 'Crispy deep-fried oyster cakes, a Maxwell classic.', 6),
  ('Zhen Zhen Porridge', 'zhen-zhen-porridge', 'chinese', '#01-54', 'Smooth Cantonese-style century egg and pork porridge.', 7),
  ('India Stall Roti Prata', 'india-stall-prata', 'indian', '#01-32', 'Fluffy prata with rich curry, made to order.', 9)
) as v(name, slug, cuisine_type, unit_number, description, avg_prep);

-- Menu for Tian Tian
with stall as (select id from stalls where slug = 'tian-tian-chicken-rice' limit 1)
insert into menu_items (stall_id, name, local_name, description, price, category, prep_minutes, sort_order, customizations)
select stall.id, v.name, v.local_name, v.description, v.price, v.category, v.prep, v.sort, v.customizations::jsonb
from stall, (values
  ('Steamed Chicken Rice', '白鸡饭', 'Tender poached chicken with fragrant rice.', 5.00, 'Mains', 6, 0, '[{"name":"Portion","options":["Regular","Large"]},{"name":"Chilli","options":["With chilli","No chilli","Extra chilli"]}]'),
  ('Roasted Chicken Rice', '烧鸡饭', 'Savoury roasted chicken with fragrant rice.', 5.50, 'Mains', 6, 1, '[{"name":"Portion","options":["Regular","Large"]}]'),
  ('Chicken Rice Set for Two', '双人套餐', 'Half chicken, two rice, two soup.', 13.00, 'Sets', 10, 2, '[]'),
  ('Bowl of Soup', '汤', 'Light chicken broth with vegetables.', 1.50, 'Sides', 3, 3, '[]')
) as v(name, local_name, description, price, category, prep, sort, customizations);
