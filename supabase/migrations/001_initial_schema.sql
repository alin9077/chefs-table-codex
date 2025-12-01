create extension if not exists "pgcrypto";

create table if not exists public.restaurants (
    id uuid primary key default gen_random_uuid(),
    owner_id uuid not null references auth.users(id) on delete cascade,
    name text not null,
    slug text not null unique,
    description text,
    origin_story text,
    specialties text[] default array[]::text[],
    location jsonb default '{}'::jsonb,
    hero_image_url text,
    logo_url text,
    view_count bigint not null default 0,
    created_at timestamptz not null default timezone('utc'::text, now()),
    updated_at timestamptz not null default timezone('utc'::text, now())
);

create table if not exists public.menu_items (
    id uuid primary key default gen_random_uuid(),
    restaurant_id uuid not null references public.restaurants(id) on delete cascade,
    name text not null,
    description text not null,
    price numeric(10, 2) not null,
    ingredients text[] default array[]::text[],
    category text default 'other',
    story text,
    images text[] default array[]::text[],
    is_featured boolean not null default false,
    display_order integer not null default 0,
    created_at timestamptz not null default timezone('utc'::text, now()),
    updated_at timestamptz not null default timezone('utc'::text, now())
);

create index if not exists menu_items_restaurant_id_idx
    on public.menu_items (restaurant_id);

create index if not exists menu_items_display_order_idx
    on public.menu_items (restaurant_id, display_order);

create index if not exists restaurants_owner_idx
    on public.restaurants (owner_id);

create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
    new.updated_at = timezone('utc'::text, now());
    return new;
end;
$$;

drop trigger if exists restaurants_set_updated_at on public.restaurants;
create trigger restaurants_set_updated_at
    before update on public.restaurants
    for each row
    execute procedure public.handle_updated_at();

drop trigger if exists menu_items_set_updated_at on public.menu_items;
create trigger menu_items_set_updated_at
    before update on public.menu_items
    for each row
    execute procedure public.handle_updated_at();

