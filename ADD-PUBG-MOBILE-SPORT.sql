-- OPTIONAL: adds a PUBG Mobile sports category. Does not add fake matches or scores.
insert into public.sports_categories (slug,name,sort_order,provider_sport_name,image_url,is_active)
values ('pubg-mobile', 'PUBG Mobile', 95, null, '/sports/pubg-mobile.webp', true)
on conflict (slug) do update set is_active=true;
