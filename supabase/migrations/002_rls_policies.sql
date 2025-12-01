alter table public.restaurants enable row level security;
alter table public.menu_items enable row level security;

create policy "Public can view restaurants"
    on public.restaurants
    for select
    using (true);

create policy "Owners can insert restaurants"
    on public.restaurants
    for insert
    with check (auth.uid() = owner_id);

create policy "Owners can update restaurants"
    on public.restaurants
    for update
    using (auth.uid() = owner_id);

create policy "Owners can delete restaurants"
    on public.restaurants
    for delete
    using (auth.uid() = owner_id);

create policy "Public can view menu items"
    on public.menu_items
    for select
    using (true);

create policy "Owners manage menu items"
    on public.menu_items
    for all
    using (
        exists (
            select 1
            from public.restaurants r
            where r.id = menu_items.restaurant_id
              and r.owner_id = auth.uid()
        )
    )
    with check (
        exists (
            select 1
            from public.restaurants r
            where r.id = menu_items.restaurant_id
              and r.owner_id = auth.uid()
        )
    );

insert into storage.buckets (id, name, public)
values
    ('menu-media', 'menu-media', true),
    ('restaurant-assets', 'restaurant-assets', true)
on conflict (id) do nothing;

alter table storage.objects enable row level security;

create policy "Public read menu buckets"
    on storage.objects
    for select
    using (bucket_id in ('menu-media', 'restaurant-assets'));

create policy "Owners write menu buckets"
    on storage.objects
    for all
    using (
        bucket_id in ('menu-media', 'restaurant-assets')
        and (
            metadata ->> 'owner_id'
        )::uuid = auth.uid()
    )
    with check (
        bucket_id in ('menu-media', 'restaurant-assets')
        and (
            metadata ->> 'owner_id'
        )::uuid = auth.uid()
    );

create or replace function public.increment_restaurant_view(rest_id uuid)
returns void
language sql
security definer
as $$
    update public.restaurants
    set view_count = view_count + 1
    where id = rest_id;
$$;

