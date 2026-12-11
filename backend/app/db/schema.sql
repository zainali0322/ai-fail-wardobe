-- ============================================================
-- AI Wardrobe — Supabase Schema
-- Run this in Supabase SQL Editor (one time)
-- ============================================================

create extension if not exists "pgcrypto";

-- Wardrobe items
create table if not exists public.wardrobe_items (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null,
  name         text not null,
  category     text not null,
  color        text,
  season       text,
  image_url    text,
  last_worn_at timestamptz,
  created_at   timestamptz default now()
);

create index if not exists idx_wardrobe_user
  on public.wardrobe_items(user_id);

-- Wear logs
create table if not exists public.wardrobe_item_wear_logs (
  id       uuid primary key default gen_random_uuid(),
  item_id  uuid not null references public.wardrobe_items(id) on delete cascade,
  user_id  uuid not null,
  worn_at  timestamptz default now()
);

create index if not exists idx_wear_logs_item
  on public.wardrobe_item_wear_logs(item_id, worn_at desc);

-- Outfit recommendations (analytics + pitch demo)
create table if not exists public.outfit_recommendations (
  id                 uuid primary key default gen_random_uuid(),
  user_id            uuid not null,
  item_ids           uuid[] not null,
  reasoning          text,
  honest_mode        boolean default false,
  hallucination_rate float default 0,
  accepted           boolean,
  created_at         timestamptz default now()
);

-- Trigger: sync last_worn_at on wear log insert
create or replace function public.update_last_worn()
returns trigger as $$
begin
  update public.wardrobe_items
     set last_worn_at = new.worn_at
   where id = new.item_id
     and (last_worn_at is null or last_worn_at < new.worn_at);
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_update_last_worn on public.wardrobe_item_wear_logs;
create trigger trg_update_last_worn
after insert on public.wardrobe_item_wear_logs
for each row execute function public.update_last_worn();

-- RLS (Row Level Security)
alter table public.wardrobe_items          enable row level security;
alter table public.wardrobe_item_wear_logs enable row level security;
alter table public.outfit_recommendations  enable row level security;

drop policy if exists "own items" on public.wardrobe_items;
create policy "own items" on public.wardrobe_items
  for all using (auth.uid() = user_id);

drop policy if exists "own wear logs" on public.wardrobe_item_wear_logs;
create policy "own wear logs" on public.wardrobe_item_wear_logs
  for all using (auth.uid() = user_id);

drop policy if exists "own recommendations" on public.outfit_recommendations;
create policy "own recommendations" on public.outfit_recommendations
  for all using (auth.uid() = user_id);

-- Storage bucket
insert into storage.buckets (id, name, public)
values ('garments', 'garments', true)
on conflict (id) do nothing;
