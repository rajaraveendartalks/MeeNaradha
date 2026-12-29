-- Anonymous readers may see only child records whose parent is published.
-- Keep the original authenticated staff policy and all write policies intact.
do $migration$
begin
  if exists(select 1 from pg_policies where schemaname='public' and tablename='box_office' and policyname='box_office_read' and 'anon'=any(roles)) then
    alter policy box_office_read on public.box_office to authenticated;
  end if;
  if not exists(select 1 from pg_policies where schemaname='public' and tablename='box_office' and policyname='box_office_public_published_read') then
    create policy box_office_public_published_read on public.box_office for select to anon
      using (exists(select 1 from public.movies m where m.id=movie_id and m.status='published'::public.content_status));
  end if;
  if exists(select 1 from pg_policies where schemaname='public' and tablename='ott_availability' and policyname='ott_availability_read' and 'anon'=any(roles)) then
    alter policy ott_availability_read on public.ott_availability to authenticated;
  end if;
  if not exists(select 1 from pg_policies where schemaname='public' and tablename='ott_availability' and policyname='ott_availability_public_published_read') then
    create policy ott_availability_public_published_read on public.ott_availability for select to anon
      using (exists(select 1 from public.ott_titles o where o.id=ott_title_id and o.status='published'::public.content_status));
  end if;
end $migration$;
