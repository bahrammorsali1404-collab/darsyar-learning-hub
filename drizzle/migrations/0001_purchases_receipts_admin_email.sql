alter table public.site_settings add column payment_info text not null default '';

create table public.purchases (
  id uuid primary key default gen_random_uuid(),
  file_id uuid not null references public.files(id) on delete cascade,
  buyer_id uuid not null references public.profiles(id) on delete cascade,
  amount_toman integer not null default 0,
  seller_share_percent integer not null default 0,
  seller_amount_toman integer not null default 0,
  tracking_code text not null check (char_length(tracking_code) between 3 and 60),
  receipt_path text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);
create index purchases_buyer_created_idx on public.purchases (buyer_id, created_at desc);
create index purchases_file_idx on public.purchases (file_id, status);
create index purchases_status_created_idx on public.purchases (status, created_at desc);
grant select, insert, update on public.purchases to authenticated;
grant all on public.purchases to service_role;
alter table public.purchases enable row level security;

create policy "Buyers, sellers and admins read purchases" on public.purchases for select to authenticated
  using (
    buyer_id = (select auth.uid())
    or file_id in (select f.id from public.files f where f.owner_id = (select auth.uid()))
    or (select public.has_role((select auth.uid()), 'admin'))
  );
create policy "Buyers submit own receipts" on public.purchases for insert to authenticated
  with check (buyer_id = (select auth.uid()));
create policy "Admins review purchases" on public.purchases for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));

create or replace function public.set_purchase_amounts()
returns trigger language plpgsql security invoker set search_path = public as $$
declare
  f record;
  pct integer;
begin
  select price_toman, owner_id, status into f from public.files where id = new.file_id;
  if not found or f.status <> 'approved' then
    raise exception 'file is not available';
  end if;
  if f.price_toman <= 0 then
    raise exception 'file is free';
  end if;
  if f.owner_id = new.buyer_id then
    raise exception 'cannot buy own file';
  end if;
  select seller_share_percent into pct from public.site_settings limit 1;
  new.amount_toman := f.price_toman;
  new.seller_share_percent := coalesce(pct, 0);
  new.seller_amount_toman := floor(f.price_toman::numeric * coalesce(pct, 0) / 100);
  new.status := 'pending';
  return new;
end;
$$;
create trigger purchases_set_amounts before insert on public.purchases
  for each row execute function public.set_purchase_amounts();

create or replace function public.my_earnings()
returns table (total bigint, sales bigint)
language sql stable security invoker set search_path = public as $$
  select coalesce(sum(p.seller_amount_toman), 0)::bigint, count(*)::bigint
  from public.purchases p join public.files f on f.id = p.file_id
  where f.owner_id = (select auth.uid()) and p.status = 'approved'
$$;
revoke execute on function public.my_earnings() from public, anon;
grant execute on function public.my_earnings() to authenticated, service_role;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''), split_part(new.email, '@', 1), ''))
  on conflict (id) do nothing;
  if lower(new.email) = 'tabriz3edu1350@gmail.com' then
    insert into public.user_roles (user_id, role) values (new.id, 'admin') on conflict do nothing;
  end if;
  return new;
end;
$$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

create policy "Buyers upload receipts into own folder" on storage.objects for insert to authenticated
  with check (bucket_id = 'receipts' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "Buyers and admins read receipts" on storage.objects for select to authenticated
  using (bucket_id = 'receipts' and ((storage.foldername(name))[1] = (select auth.uid())::text or (select public.has_role((select auth.uid()), 'admin'))));