create table if not exists public.products (
    id uuid primary key default gen_random_uuid(),
    slug text not null unique,
    name text not null,
    description text not null default '',
    price numeric(10, 2) not null check (price >= 0),
    image_path text not null default '',
    is_active boolean not null default true,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

-- Upgrade an existing products table as well as supporting a fresh install.
alter table public.products
    add column if not exists slug text,
    add column if not exists name text not null default 'Untitled arrangement',
    add column if not exists description text not null default '',
    add column if not exists price numeric(10, 2) not null default 0,
    add column if not exists image_path text not null default '',
    add column if not exists is_active boolean not null default true,
    add column if not exists created_at timestamptz not null default now(),
    add column if not exists updated_at timestamptz not null default now();

with normalized_products as (
    select
        id,
        coalesce(
            nullif(trim(both '-' from regexp_replace(lower(trim(name)), '[^a-z0-9]+', '-', 'g')), ''),
            'arrangement'
        ) as base_slug
    from public.products
    where slug is null or trim(slug) = ''
), ranked_products as (
    select
        id,
        base_slug,
        row_number() over (partition by base_slug order by id::text) as duplicate_number
    from normalized_products
)
update public.products as products
set slug = ranked_products.base_slug || case
    when ranked_products.duplicate_number = 1 then ''
    else '-' || ranked_products.duplicate_number::text
end
from ranked_products
where products.id = ranked_products.id;

alter table public.products alter column slug set not null;
create unique index if not exists products_slug_key on public.products (slug);

alter table public.products enable row level security;

drop policy if exists "Anyone can read active products" on public.products;
create policy "Anyone can read active products"
    on public.products
    for select
    to anon, authenticated
    using (is_active);

grant select on public.products to anon, authenticated;

insert into public.products (slug, name, description, price, image_path)
values
    ('dawn-bloom', 'DAWN BLOOM', 'A bright, seasonal bunch arranged with fresh floral textures.', 55.00, 'Dawn_Bloom.png'),
    ('solstice-stems', 'SOLSTICE STEMS', 'A sunny statement bunch with an easy, natural shape.', 30.00, 'Solstice.png'),
    ('whisper-green', 'Whisper Green', 'A soft, green-forward arrangement for everyday moments.', 30.00, 'Whisper.png'),
    ('clarity-petals', 'Clarity Petals', 'A thoughtful mix of seasonal stems in a clean, modern style.', 30.00, 'Clarity.png'),
    ('river-blooms', 'River Blooms', 'An airy floral bunch inspired by the colors of the garden.', 30.00, 'River.png'),
    ('moonlight-meadow', 'MOONLIGHT MEADOW', 'A generous meadow-inspired arrangement with layered blooms.', 120.00, 'Solstice.png'),
    ('ember-stems', 'Ember Stems', 'Warm-toned seasonal flowers with a rich, expressive finish.', 55.00, 'Ember.png'),
    ('skyline-petals', 'Skyline Petals', 'A sculptural arrangement with a modern silhouette.', 75.00, 'Skyline.png'),
    ('still-waters', 'STILL WATERS', 'A premium, abundant arrangement made for a memorable moment.', 250.00, 'flowers.png')
on conflict (slug) do update set
    name = excluded.name,
    description = excluded.description,
    price = excluded.price,
    image_path = excluded.image_path,
    is_active = true,
    updated_at = now();

create table if not exists public.orders (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references auth.users (id) on delete cascade,
    status text not null default 'received' check (status in ('received', 'processing', 'completed', 'cancelled')),
    customer_name text not null,
    customer_email text not null,
    customer_phone text not null,
    customer_address text not null,
    customer_city text not null,
    customer_postal_code text not null,
    total_amount numeric(10, 2) not null default 0 check (total_amount >= 0),
    created_at timestamptz not null default now()
);

create index if not exists orders_user_id_created_at_idx
    on public.orders (user_id, created_at desc);

alter table public.orders enable row level security;

drop policy if exists "Users can read their own orders" on public.orders;
create policy "Users can read their own orders"
    on public.orders
    for select
    to authenticated
    using ((select auth.uid()) = user_id);

grant select on public.orders to authenticated;
revoke insert, update, delete on public.orders from anon, authenticated;

create table if not exists public.order_items (
    id uuid primary key default gen_random_uuid(),
    order_id uuid not null references public.orders (id) on delete cascade,
    product_id uuid references public.products (id) on delete set null,
    product_name text not null,
    quantity integer not null check (quantity between 1 and 99),
    unit_price numeric(10, 2) not null check (unit_price >= 0),
    line_total numeric(10, 2) not null check (line_total >= 0),
    created_at timestamptz not null default now()
);

create index if not exists order_items_order_id_idx
    on public.order_items (order_id);

alter table public.order_items enable row level security;

drop policy if exists "Users can read their own order items" on public.order_items;
create policy "Users can read their own order items"
    on public.order_items
    for select
    to authenticated
    using (
        exists (
            select 1
            from public.orders
            where orders.id = order_items.order_id
              and orders.user_id = (select auth.uid())
        )
    );

grant select on public.order_items to authenticated;
revoke insert, update, delete on public.order_items from anon, authenticated;

create or replace function public.place_order(
    p_customer_name text,
    p_customer_email text,
    p_customer_phone text,
    p_customer_address text,
    p_customer_city text,
    p_customer_postal_code text,
    p_items jsonb
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_user_id uuid := auth.uid();
    v_order_id uuid;
    v_item jsonb;
    v_product public.products%rowtype;
    v_quantity integer;
    v_total numeric(10, 2) := 0;
begin
    if v_user_id is null then
        raise exception 'You must be signed in to place an order.';
    end if;

    if nullif(trim(p_customer_name), '') is null
       or nullif(trim(p_customer_email), '') is null
       or nullif(trim(p_customer_phone), '') is null
       or nullif(trim(p_customer_address), '') is null
       or nullif(trim(p_customer_city), '') is null
       or nullif(trim(p_customer_postal_code), '') is null then
        raise exception 'Please complete all customer information.';
    end if;

    if jsonb_typeof(p_items) is distinct from 'array' then
        raise exception 'Your cart is empty.';
    end if;

    if jsonb_array_length(p_items) = 0 then
        raise exception 'Your cart is empty.';
    end if;

    insert into public.orders (
        user_id, customer_name, customer_email, customer_phone,
        customer_address, customer_city, customer_postal_code
    ) values (
        v_user_id, trim(p_customer_name), lower(trim(p_customer_email)), trim(p_customer_phone),
        trim(p_customer_address), trim(p_customer_city), trim(p_customer_postal_code)
    ) returning id into v_order_id;

    for v_item in select value from jsonb_array_elements(p_items)
    loop
        if (v_item ->> 'quantity') !~ '^[0-9]+$' then
            raise exception 'Each quantity must be a whole number.';
        end if;
        v_quantity := (v_item ->> 'quantity')::integer;
        if v_quantity < 1 or v_quantity > 99 then
            raise exception 'Quantities must be between 1 and 99.';
        end if;

        select * into v_product
        from public.products
        where id = (v_item ->> 'product_id')::uuid
          and is_active = true;

        if not found then
            raise exception 'A product in your cart is no longer available.';
        end if;

        insert into public.order_items (
            order_id, product_id, product_name, quantity, unit_price, line_total
        ) values (
            v_order_id, v_product.id, v_product.name, v_quantity,
            v_product.price, v_product.price * v_quantity
        );

        v_total := v_total + (v_product.price * v_quantity);
    end loop;

    update public.orders
    set total_amount = v_total
    where id = v_order_id;

    return v_order_id;
end;
$$;

revoke all on function public.place_order(text, text, text, text, text, text, jsonb) from public;
revoke all on function public.place_order(text, text, text, text, text, text, jsonb) from anon;
grant execute on function public.place_order(text, text, text, text, text, text, jsonb) to authenticated;
