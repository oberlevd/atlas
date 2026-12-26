begin;

create table if not exists public.atlases (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(btrim(name)) between 1 and 80)
);
create table if not exists public.atlas_members (
  atlas_id uuid references public.atlases on delete cascade,
  user_id uuid references auth.users on delete cascade,
  role text not null check (role in ('owner', 'member')),
  primary key (atlas_id, user_id)
);
create table if not exists public.atlas_invites (
  token uuid primary key default gen_random_uuid(),
  atlas_id uuid not null references public.atlases on delete cascade,
  email text not null,
  expires_at timestamptz not null default (now() + interval '48 hours')
);
create table if not exists public.atlas_places (
  atlas_id uuid references public.atlases on delete cascade,
  id uuid not null,
  title text not null check (length(btrim(title)) between 1 and 100),
  location text not null check (length(location) <= 100),
  note text not null check (length(note) <= 1000),
  photo text not null check (length(photo) <= 2500000 and photo like 'data:image/jpeg;base64,%'),
  updated_at timestamptz not null default now(),
  primary key (atlas_id, id)
);

alter table public.atlases enable row level security;
alter table public.atlas_members enable row level security;
alter table public.atlas_invites enable row level security;
alter table public.atlas_places enable row level security;

revoke all on public.atlases, public.atlas_members, public.atlas_invites, public.atlas_places from anon, authenticated;
grant select on public.atlases, public.atlas_members to authenticated;
grant select, insert, update, delete on public.atlas_places to authenticated;

drop policy if exists own_atlas_memberships on public.atlas_members;
create policy own_atlas_memberships on public.atlas_members for select to authenticated
  using (user_id = (select auth.uid()));
drop policy if exists own_atlases on public.atlases;
create policy own_atlases on public.atlases for select to authenticated
  using (exists (select 1 from public.atlas_members m where m.atlas_id = atlases.id and m.user_id = (select auth.uid())));
drop policy if exists own_atlas_places on public.atlas_places;
create policy own_atlas_places on public.atlas_places for all to authenticated
  using (exists (select 1 from public.atlas_members m where m.atlas_id = atlas_places.atlas_id and m.user_id = (select auth.uid())))
  with check (exists (select 1 from public.atlas_members m where m.atlas_id = atlas_places.atlas_id and m.user_id = (select auth.uid())));

create or replace function public.create_atlas(atlas_name text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare created uuid;
begin
  if auth.uid() is null then raise exception 'Sign in required'; end if;
  insert into public.atlases (name) values (btrim(atlas_name)) returning id into created;
  insert into public.atlas_members values (created, auth.uid(), 'owner');
  return created;
end; $$;

create or replace function public.invite_to_atlas(target_atlas uuid, invite_email text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare created uuid;
begin
  if not exists (select 1 from public.atlas_members where atlas_id = target_atlas and user_id = auth.uid() and role = 'owner') then
    raise exception 'Only the atlas owner can invite';
  end if;
  if invite_email is null or length(invite_email) > 254 or position('@' in invite_email) < 2 then
    raise exception 'Invalid email';
  end if;
  insert into public.atlas_invites (atlas_id, email) values (target_atlas, lower(btrim(invite_email))) returning token into created;
  return created;
end; $$;

create or replace function public.join_atlas(invite_token uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare target uuid;
begin
  if auth.uid() is null then raise exception 'Sign in required'; end if;
  delete from public.atlas_invites i where i.token = invite_token and i.expires_at > now()
    and i.email = lower(auth.jwt()->>'email') returning i.atlas_id into target;
  if target is null then raise exception 'Invite invalid, expired or addressed to another email'; end if;
  insert into public.atlas_members values (target, auth.uid(), 'member') on conflict do nothing;
  return target;
end; $$;

revoke all on function public.create_atlas(text), public.invite_to_atlas(uuid, text), public.join_atlas(uuid) from public, anon, authenticated;
grant execute on function public.create_atlas(text), public.invite_to_atlas(uuid, text), public.join_atlas(uuid) to authenticated;

commit;
