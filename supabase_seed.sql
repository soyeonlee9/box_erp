-- 1. Create a Helper Function to salt and hash password
-- pgcrypto extension is required (Supabase has this enabled by default)
create extension if not exists pgcrypto;

-- 2. Insert Archetype (Headquarters) Admin
insert into auth.users (id, instance_id, email, encrypted_password, email_confirmed_at, raw_user_meta_data, created_at, updated_at, role, aud)
select gen_random_uuid(), '00000000-0000-0000-0000-000000000000', 'archetype@box.com', crypt('12341234', gen_salt('bf')), now(), '{"full_name": "본사 총괄 관리자", "role": "ARCHETYPE"}', now(), now(), 'authenticated', 'authenticated'
where not exists (select 1 from auth.users where email = 'archetype@box.com');

-- 3. Insert Dawon (Internal Partner Factory)
insert into auth.users (id, instance_id, email, encrypted_password, email_confirmed_at, raw_user_meta_data, created_at, updated_at, role, aud)
select gen_random_uuid(), '00000000-0000-0000-0000-000000000000', 'dawon@box.com', crypt('12341234', gen_salt('bf')), now(), '{"full_name": "다원테트라 공장장", "role": "DAWON"}', now(), now(), 'authenticated', 'authenticated'
where not exists (select 1 from auth.users where email = 'dawon@box.com');

-- 4. Insert Outsource (External Partner Factory)
insert into auth.users (id, instance_id, email, encrypted_password, email_confirmed_at, raw_user_meta_data, created_at, updated_at, role, aud)
select gen_random_uuid(), '00000000-0000-0000-0000-000000000000', 'outsource@box.com', crypt('12341234', gen_salt('bf')), now(), '{"full_name": "외주 박스 공장", "role": "OUTSOURCE"}', now(), now(), 'authenticated', 'authenticated'
where not exists (select 1 from auth.users where email = 'outsource@box.com');
