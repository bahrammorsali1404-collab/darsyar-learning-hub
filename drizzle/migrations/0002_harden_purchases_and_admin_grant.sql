alter table public.files add column review_note text not null default '';
alter table public.purchases add column review_note text not null default '';
alter table public.purchases add column paid_amount_toman integer not null default 0 check (paid_amount_toman >= 0);
alter table public.purchases add column paid_on text not null default '' check (char_length(paid_on) <= 20);

create unique index purchases_one_open_per_buyer_file on public.purchases (file_id, buyer_id) where status in ('pending', 'approved');
create unique index purchases_tracking_code_once on public.purchases (tracking_code) where status <> 'rejected';

create or replace function public.guard_purchase_review()
returns trigger language plpgsql security invoker set search_path = public as $$
begin
  if old.status <> 'pending' then
    raise exception 'purchase already reviewed';
  end if;
  new.file_id := old.file_id;
  new.buyer_id := old.buyer_id;
  new.amount_toman := old.amount_toman;
  new.seller_share_percent := old.seller_share_percent;
  new.seller_amount_toman := old.seller_amount_toman;
  new.tracking_code := old.tracking_code;
  new.receipt_path := old.receipt_path;
  new.paid_amount_toman := old.paid_amount_toman;
  new.paid_on := old.paid_on;
  new.created_at := old.created_at;
  return new;
end;
$$;
create trigger purchases_guard_review before update on public.purchases
  for each row execute function public.guard_purchase_review();

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''), split_part(new.email, '@', 1), ''))
  on conflict (id) do nothing;
  if lower(new.email) = 'tabriz3edu1350@gmail.com' and new.email_confirmed_at is not null then
    insert into public.user_roles (user_id, role) values (new.id, 'admin') on conflict do nothing;
  end if;
  return new;
end;
$$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

create or replace function public.grant_admin_on_confirm()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if lower(new.email) = 'tabriz3edu1350@gmail.com' and new.email_confirmed_at is not null then
    insert into public.user_roles (user_id, role) values (new.id, 'admin') on conflict do nothing;
  end if;
  return new;
end;
$$;
revoke execute on function public.grant_admin_on_confirm() from public, anon, authenticated;
create trigger on_auth_user_confirmed after update of email_confirmed_at on auth.users
  for each row execute function public.grant_admin_on_confirm();

delete from public.user_roles ur using auth.users u
  where ur.user_id = u.id and ur.role = 'admin' and lower(u.email) = 'tabriz3edu1350@gmail.com' and u.email_confirmed_at is null;
insert into public.user_roles (user_id, role)
  select id, 'admin' from auth.users where lower(email) = 'tabriz3edu1350@gmail.com' and email_confirmed_at is not null
  on conflict do nothing;