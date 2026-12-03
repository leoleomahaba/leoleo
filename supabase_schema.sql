-- LEO LEO Supabase schema
-- Run in Supabase SQL Editor. Enable email confirmation in Authentication settings.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 2 and 40),
  gender text not null check (gender in ('woman','man','other')),
  birth_date date not null,
  region text,
  bio text check (char_length(coalesce(bio,'')) <= 500),
  interests text check (char_length(coalesce(interests,'')) <= 180),
  avatar_url text,
  is_visible boolean not null default true,
  is_verified boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint adult_only check (birth_date <= (current_date - interval '18 years')::date)
);

create table if not exists public.likes (
  id uuid primary key default gen_random_uuid(),
  from_user uuid not null references public.profiles(id) on delete cascade,
  to_user uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(from_user,to_user),
  check(from_user <> to_user)
);

create table if not exists public.matches (
  id uuid primary key default gen_random_uuid(),
  user_one uuid not null references public.profiles(id) on delete cascade,
  user_two uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(user_one,user_two),
  check(user_one < user_two)
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles(id) on delete cascade,
  receiver_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check(char_length(body) between 1 and 2000),
  created_at timestamptz not null default now(),
  check(sender_id <> receiver_id)
);

create table if not exists public.blocks (
  id uuid primary key default gen_random_uuid(),
  blocker_id uuid not null references public.profiles(id) on delete cascade,
  blocked_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(blocker_id,blocked_id),
  check(blocker_id <> blocked_id)
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  reported_id uuid not null references public.profiles(id) on delete cascade,
  reason text not null check(char_length(reason) between 5 and 1000),
  status text not null default 'open' check(status in ('open','reviewing','resolved','dismissed')),
  created_at timestamptz not null default now(),
  check(reporter_id <> reported_id)
);

create index if not exists profiles_visible_idx on public.profiles(is_visible, created_at desc);
create index if not exists likes_to_user_idx on public.likes(to_user);
create index if not exists messages_pair_idx on public.messages(sender_id,receiver_id,created_at);

alter table public.profiles enable row level security;
alter table public.likes enable row level security;
alter table public.matches enable row level security;
alter table public.messages enable row level security;
alter table public.blocks enable row level security;
alter table public.reports enable row level security;

-- Profiles: signed-in members can see visible profiles; each member edits only their own.
create policy "members read visible profiles" on public.profiles for select to authenticated
using (is_visible = true or id = auth.uid());
create policy "members create own profile" on public.profiles for insert to authenticated
with check (id = auth.uid() and birth_date <= (current_date - interval '18 years')::date);
create policy "members update own profile" on public.profiles for update to authenticated
using (id = auth.uid()) with check (id = auth.uid() and birth_date <= (current_date - interval '18 years')::date);

-- Likes are visible only to the two involved users.
create policy "users read likes involving them" on public.likes for select to authenticated
using (from_user = auth.uid() or to_user = auth.uid());
create policy "users send own likes" on public.likes for insert to authenticated
with check (from_user = auth.uid() and from_user <> to_user);
create policy "users remove own likes" on public.likes for delete to authenticated
using (from_user = auth.uid());

-- Matches are private to their participants.
create policy "participants read matches" on public.matches for select to authenticated
using (user_one = auth.uid() or user_two = auth.uid());
-- Match rows should be created by the secure trigger below, not by clients.
create or replace function public.create_match_after_mutual_like()
returns trigger language plpgsql security definer set search_path = public as $$
declare a uuid; b uuid;
begin
  if exists(select 1 from public.likes where from_user = new.to_user and to_user = new.from_user) then
    a := least(new.from_user,new.to_user); b := greatest(new.from_user,new.to_user);
    insert into public.matches(user_one,user_two) values(a,b) on conflict(user_one,user_two) do nothing;
  end if;
  return new;
end; $$;
drop trigger if exists mutual_like_match on public.likes;
create trigger mutual_like_match after insert on public.likes
for each row execute function public.create_match_after_mutual_like();

-- Messages can be sent/read only by match participants and only after a mutual match.
create policy "matched users read messages" on public.messages for select to authenticated
using (
 (sender_id = auth.uid() or receiver_id = auth.uid())
 and exists(select 1 from public.matches m where
   (m.user_one = least(messages.sender_id,messages.receiver_id) and m.user_two = greatest(messages.sender_id,messages.receiver_id)))
 and not exists(select 1 from public.blocks b where
   (b.blocker_id = auth.uid() and b.blocked_id = case when messages.sender_id=auth.uid() then messages.receiver_id else messages.sender_id end)
   or (b.blocker_id = case when messages.sender_id=auth.uid() then messages.receiver_id else messages.sender_id end and b.blocked_id=auth.uid()))
);
create policy "matched users send messages" on public.messages for insert to authenticated
with check(sender_id = auth.uid() and exists(select 1 from public.matches m where
  m.user_one = least(sender_id,receiver_id) and m.user_two = greatest(sender_id,receiver_id))
  and not exists(select 1 from public.blocks b where
   (b.blocker_id=sender_id and b.blocked_id=receiver_id) or (b.blocker_id=receiver_id and b.blocked_id=sender_id)));

create policy "users read own blocks" on public.blocks for select to authenticated
using(blocker_id=auth.uid());
create policy "users create own blocks" on public.blocks for insert to authenticated
with check(blocker_id=auth.uid() and blocker_id<>blocked_id);
create policy "users remove own blocks" on public.blocks for delete to authenticated
using(blocker_id=auth.uid());

create policy "users create reports" on public.reports for insert to authenticated
with check(reporter_id=auth.uid() and reporter_id<>reported_id);
create policy "reporter reads own reports" on public.reports for select to authenticated
using(reporter_id=auth.uid());

-- Public avatar bucket. Use random, non-sensitive profile images only.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('avatars','avatars',true,3145728,array['image/jpeg','image/png','image/webp'])
on conflict(id) do nothing;
create policy "authenticated upload own avatar" on storage.objects for insert to authenticated
with check(bucket_id='avatars' and (storage.foldername(name))[1]=auth.uid()::text);
create policy "authenticated update own avatar" on storage.objects for update to authenticated
using(bucket_id='avatars' and (storage.foldername(name))[1]=auth.uid()::text)
with check(bucket_id='avatars' and (storage.foldername(name))[1]=auth.uid()::text);
create policy "avatars public read" on storage.objects for select to public
using(bucket_id='avatars');

-- Do not expose admin privileges through client-editable profile columns.
-- Create/administer trusted admin roles separately from Supabase dashboard.
