-- 1. Add approval_status column to profiles
alter table public.profiles
add column if not exists approval_status text check (approval_status in ('PENDING', 'APPROVED', 'REJECTED')) default 'PENDING';

-- 2. Update existing profiles to be APPROVED so the initial seed accounts don't get locked out
update public.profiles set approval_status = 'APPROVED' where email in ('archetype@box.com', 'dawon@box.com', 'outsource@box.com');

-- 3. Update handle_new_user function to include approval_status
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
