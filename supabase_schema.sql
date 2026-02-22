-- Create Users / Profiles Table (Linked to Supabase Auth)
create table public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  email text unique not null,
  full_name text,
  role text check (role in ('ARCHETYPE', 'DAWON', 'OUTSOURCE')) default 'OUTSOURCE',
  company_name text,
  approval_status text check (approval_status in ('PENDING', 'APPROVED', 'REJECTED')) default 'PENDING',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS for profiles
alter table public.profiles enable row level security;
create policy "Public profiles are viewable by everyone." on profiles for select using (true);
create policy "Users can insert their own profile." on profiles for insert with check (auth.uid() = id);
create policy "Users can update own profile." on profiles for update using (auth.uid() = id);

-- Create Box Orders Table
create table public.box_orders (
  id text primary key, -- Custom ID like 'B2B-20231010-001'
  box_type text not null,
  brand text default '미상',
  quantity integer not null default 0,
  unit text default '개',
  due_date text,
  paper_type text,
  coating text,
  spec_description text,
  design_file_url text,
  quotation_price integer,
  assigned_to text,
  status text check (status in ('발주 대기', '생산 중', '생산 완료', '반려됨')) default '발주 대기',
  sub_status text check (sub_status in ('원단 입고', '인쇄 중', '코팅/가공 중', '검수 중', '출고 대기', null)),
  rejection_reason text,
  is_sample boolean default false,
  delivery_method text,
  tracking_number text,
  order_type text check (order_type in ('B2B', 'B2C')) default 'B2B',
  b2c_info jsonb, -- JSON field for B2C internal details (receiver, address, etc)
  history jsonb default '[]'::jsonb, -- Store history events as JSON array
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS for box_orders
alter table public.box_orders enable row level security;
create policy "Authenticated users can view orders" on box_orders for select using (auth.role() = 'authenticated');
create policy "Authenticated users can insert orders" on box_orders for insert with check (auth.role() = 'authenticated');
create policy "Authenticated users can update orders" on box_orders for update using (auth.role() = 'authenticated');
create policy "Authenticated users can delete orders" on box_orders for delete using (auth.role() = 'authenticated');

-- Function to handle user creation via trigger
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, role, approval_status)
  values (
    new.id, 
    new.email, 
    new.raw_user_meta_data->>'full_name', 
    coalesce(new.raw_user_meta_data->>'role', 'OUTSOURCE'),
    coalesce(new.raw_user_meta_data->>'approval_status', 'PENDING')
  );
  return new;
end;
$$ language plpgsql security definer;

-- Trigger to create profile when auth.user is created
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
