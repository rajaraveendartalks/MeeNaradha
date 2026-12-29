-- Run only after the migration on the isolated test database. All fixtures roll back.
begin;
select set_config('request.jwt.claims',jsonb_build_object('sub',(select user_id::text from public.user_roles where role='admin' limit 1),'role','authenticated')::text,true);
do $test$
declare suffix text:=gen_random_uuid()::text;published_movie uuid;private_movie uuid;published_ott uuid;private_ott uuid;platform uuid;public_box uuid;private_box uuid;public_availability uuid;private_availability uuid;
begin
 insert into public.movies(slug,title_en,status) values('discovery-public-'||suffix,'Public test movie','published') returning id into published_movie;
 insert into public.movies(slug,title_en,status) values('discovery-private-'||suffix,'Private test movie','draft') returning id into private_movie;
 insert into public.ott_titles(slug,title_en,status,movie_id) values('discovery-public-ott-'||suffix,'Public streaming title','published',published_movie) returning id into published_ott;
 insert into public.ott_titles(slug,title_en,status,movie_id) values('discovery-private-ott-'||suffix,'Draft streaming title','draft',private_movie) returning id into private_ott;
 insert into public.ott_platforms(slug,name_en) values('discovery-platform-'||suffix,'Test platform') returning id into platform;
 insert into public.box_office(movie_id,territory,period_start,gross_amount,source_name) values(published_movie,'Test',current_date,1,'Fixture') returning id into public_box;
 insert into public.box_office(movie_id,territory,period_start,gross_amount,source_name) values(private_movie,'Test',current_date,1,'Fixture') returning id into private_box;
 insert into public.ott_availability(ott_title_id,platform_id,region_code) values(published_ott,platform,'IN') returning id into public_availability;
 insert into public.ott_availability(ott_title_id,platform_id,region_code) values(private_ott,platform,'IN') returning id into private_availability;
 perform set_config('discovery_test.public_box',public_box::text,true);perform set_config('discovery_test.private_box',private_box::text,true);
 perform set_config('discovery_test.public_availability',public_availability::text,true);perform set_config('discovery_test.private_availability',private_availability::text,true);
end $test$;
select set_config('request.jwt.claims','{}',true);
set local role anon;
do $test$
begin
 if not exists(select 1 from public.box_office where id=current_setting('discovery_test.public_box')::uuid) or exists(select 1 from public.box_office where id=current_setting('discovery_test.private_box')::uuid) then raise exception 'Box office published-parent rule failed';end if;
 if not exists(select 1 from public.ott_availability where id=current_setting('discovery_test.public_availability')::uuid) or exists(select 1 from public.ott_availability where id=current_setting('discovery_test.private_availability')::uuid) then raise exception 'OTT availability published-parent rule failed';end if;
end $test$;
rollback;
