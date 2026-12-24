-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. Tables Table
create table public.tables (
    id uuid default uuid_generate_v4() primary key,
    number text not null unique,
    status text not null default 'available' check (status in ('available', 'occupied', 'cleaning')),
    customer_name text,
    session_id text,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Menu Items Table
create table public.menu_items (
    id uuid default uuid_generate_v4() primary key,
    name text not null,
    description text,
    price numeric not null,
    category text not null,
    image text,
    is_veg boolean default true,
    popular boolean default false,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. Orders Table
create table public.orders (
    id text primary key, -- Use custom ORD/PCL prefixes or UUID
    table_number text not null,
    customer_name text not null,
    total numeric not null,
    status text not null default 'pending' check (status in ('pending', 'preparing', 'ready', 'delivered', 'cancelled')),
    order_type text not null check (order_type in ('table', 'parcel')),
    payment_method text check (payment_method in ('cash', 'upi', 'split')),
    split_cash numeric,
    split_upi numeric,
    customer_mobile text,
    payment_completed boolean default false,
    parcel_number text,
    preparing_started_at timestamp with time zone,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. Order Items Table
create table public.order_items (
    id uuid default uuid_generate_v4() primary key,
    order_id text references public.orders(id) on delete cascade not null,
    menu_item_id uuid references public.menu_items(id) not null,
    quantity integer not null default 1,
    added_by text check (added_by in ('customer', 'waiter', 'cashier')),
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.tables enable row level security;
alter table public.menu_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Create open policies for ease of development (in production, use stricter policies based on Supabase Auth)
create policy "Allow all operations on tables" on public.tables for all using (true);
create policy "Allow all operations on menu_items" on public.menu_items for all using (true);
create policy "Allow all operations on orders" on public.orders for all using (true);
create policy "Allow all operations on order_items" on public.order_items for all using (true);

-- Initial Data seeding for Tables
DO $$
BEGIN
    FOR i IN 1..25 LOOP
        INSERT INTO public.tables (number) VALUES (i::text) ON CONFLICT (number) DO NOTHING;
    END LOOP;
END $$;

-- 5. Settings Table
create table public.settings (
    id integer primary key default 1 check (id = 1), -- Only allow one row
    cafe_name text not null default 'SmartCafe',
    tax_rate numeric not null default 5,
    currency text not null default '₹',
    default_prep_time integer not null default 20,
    enable_notifications boolean not null default true,
    enable_sounds boolean not null default true,
    auto_accept_orders boolean not null default false,
    max_tables_per_waiter integer not null default 5,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.settings enable row level security;
create policy "Allow all operations on settings" on public.settings for all using (true);

-- Initial Data seeding for Settings
INSERT INTO public.settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;
