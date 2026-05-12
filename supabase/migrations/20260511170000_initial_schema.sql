create extension if not exists "pgcrypto";

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to authenticated, service_role;

create type public.subspace_visibility as enum ('public', 'private', 'restricted');
create type public.posting_mode as enum ('open', 'approval_required', 'mods_only');
create type public.join_mode as enum ('open', 'request_required', 'invite_only');
create type public.subspace_member_role as enum ('member', 'mod', 'owner');
create type public.subspace_member_status as enum ('active', 'muted', 'banned', 'pending');
create type public.post_type as enum ('text', 'question', 'resource', 'link', 'image', 'video', 'poll', 'notice', 'meme');
create type public.post_status as enum ('published', 'pending', 'removed', 'draft');
create type public.embed_type as enum ('image', 'video', 'gif', 'resource', 'link');
create type public.embed_status as enum ('active', 'blocked', 'failed');
create type public.vote_target_type as enum ('post', 'comment');
create type public.report_target_type as enum ('post', 'comment', 'user', 'subspace');
create type public.report_status as enum ('pending', 'reviewed', 'actioned', 'dismissed');
create type public.theme_preference as enum ('dark', 'light', 'system');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null check (username ~ '^[a-z0-9][a-z0-9-]{2,31}$'),
  display_name text not null default '',
  avatar_url text,
  banner_url text,
  bio text not null default '' check (char_length(bio) <= 500),
  aura integer not null default 0,
  preparing_for text,
  board text,
  group_name text,
  onboarding_completed boolean not null default false,
  show_followers boolean not null default true,
  show_active_communities boolean not null default true,
  mature_profile boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.spaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  description text not null default '',
  icon_url text,
  created_at timestamptz not null default now()
);

create table public.subspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  description text not null default '',
  icon_url text,
  banner_url text,
  owner_id uuid not null references public.profiles(id) on delete cascade,
  visibility public.subspace_visibility not null default 'public',
  posting_mode public.posting_mode not null default 'open',
  join_mode public.join_mode not null default 'open',
  rules jsonb not null default '[]'::jsonb check (jsonb_typeof(rules) = 'array'),
  join_questions jsonb not null default '[]'::jsonb check (jsonb_typeof(join_questions) = 'array' and jsonb_array_length(join_questions) <= 5),
  weekly_visitors integer not null default 0 check (weekly_visitors >= 0),
  weekly_contributions integer not null default 0 check (weekly_contributions >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.subspace_spaces (
  subspace_id uuid not null references public.subspaces(id) on delete cascade,
  space_id uuid not null references public.spaces(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (subspace_id, space_id)
);

create table public.subspace_subjects (
  subspace_id uuid not null references public.subspaces(id) on delete cascade,
  subject text not null,
  created_at timestamptz not null default now(),
  primary key (subspace_id, subject)
);

create table public.subspace_members (
  subspace_id uuid not null references public.subspaces(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role public.subspace_member_role not null default 'member',
  status public.subspace_member_status not null default 'active',
  created_at timestamptz not null default now(),
  primary key (subspace_id, user_id)
);

create table public.subspace_moderators (
  subspace_id uuid not null references public.subspaces(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  permissions jsonb not null default '{}'::jsonb check (jsonb_typeof(permissions) = 'object'),
  created_at timestamptz not null default now(),
  primary key (subspace_id, user_id)
);

create table public.join_requests (
  id uuid primary key default gen_random_uuid(),
  subspace_id uuid not null references public.subspaces(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  answers jsonb not null default '[]'::jsonb check (jsonb_typeof(answers) = 'array'),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  reviewed_by uuid references public.profiles(id) on delete set null,
  review_note text,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);

create table public.post_flairs (
  id uuid primary key default gen_random_uuid(),
  subspace_id uuid not null references public.subspaces(id) on delete cascade,
  name text not null,
  color text not null default '#d87a18',
  created_at timestamptz not null default now(),
  unique (subspace_id, name)
);

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  subspace_id uuid not null references public.subspaces(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  type public.post_type not null,
  title text not null check (char_length(title) between 1 and 300),
  body_json jsonb not null default '{"type":"doc","content":[]}'::jsonb,
  flair_id uuid references public.post_flairs(id) on delete set null,
  status public.post_status not null default 'published',
  solved boolean not null default false,
  best_comment_id uuid,
  pinned boolean not null default false,
  locked boolean not null default false,
  mature boolean not null default false,
  views_count integer not null default 0 check (views_count >= 0),
  score integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.post_embeds (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  type public.embed_type not null,
  provider text not null,
  original_url text not null,
  embed_url text,
  thumbnail_url text,
  title text,
  description text,
  aspect_ratio numeric(8,4),
  status public.embed_status not null default 'active',
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table public.embed_metadata_cache (
  normalized_url text primary key,
  kind public.embed_type not null,
  provider text not null,
  metadata jsonb not null default '{}'::jsonb,
  fetched_at timestamptz not null default now(),
  expires_at timestamptz not null
);

create table public.resource_meta (
  post_id uuid primary key references public.posts(id) on delete cascade,
  resource_type text not null,
  subject text,
  level text,
  board text,
  year integer,
  external_url text not null
);

create table public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  parent_id uuid references public.comments(id) on delete cascade,
  body_json jsonb not null default '{"type":"doc","content":[]}'::jsonb,
  status text not null default 'published' check (status in ('published', 'removed')),
  score integer not null default 0,
  best_answer boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.posts
  add constraint posts_best_comment_fk foreign key (best_comment_id)
  references public.comments(id) on delete set null;

create table public.votes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  target_type public.vote_target_type not null,
  target_id uuid not null,
  value smallint not null check (value in (-1, 1)),
  created_at timestamptz not null default now(),
  unique (user_id, target_type, target_id)
);

create table public.saved_posts (
  user_id uuid not null references public.profiles(id) on delete cascade,
  post_id uuid not null references public.posts(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, post_id)
);

create table public.hidden_posts (
  user_id uuid not null references public.profiles(id) on delete cascade,
  post_id uuid not null references public.posts(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, post_id)
);

create table public.follows (
  follower_id uuid not null references public.profiles(id) on delete cascade,
  following_user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, following_user_id),
  check (follower_id <> following_user_id)
);

create table public.subspace_follows (
  user_id uuid not null references public.profiles(id) on delete cascade,
  subspace_id uuid not null references public.subspaces(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, subspace_id)
);

create table public.space_follows (
  user_id uuid not null references public.profiles(id) on delete cascade,
  space_id uuid not null references public.spaces(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, space_id)
);

create table public.subspace_user_flairs (
  subspace_id uuid not null references public.subspaces(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  flair text not null check (char_length(flair) <= 40),
  assigned_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  primary key (subspace_id, user_id)
);

create table public.blocked_users (
  blocker_id uuid not null references public.profiles(id) on delete cascade,
  blocked_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);

create table public.blocked_spaces (
  user_id uuid not null references public.profiles(id) on delete cascade,
  space_id uuid not null references public.spaces(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, space_id)
);

create table public.blocked_subspaces (
  user_id uuid not null references public.profiles(id) on delete cascade,
  subspace_id uuid not null references public.subspaces(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, subspace_id)
);

create table public.blocked_categories (
  user_id uuid not null references public.profiles(id) on delete cascade,
  category text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, category)
);

create table public.blocked_flairs (
  user_id uuid not null references public.profiles(id) on delete cascade,
  flair text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, flair)
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  target_type public.report_target_type not null,
  target_id uuid not null,
  reason text not null,
  details text,
  status public.report_status not null default 'pending',
  reviewed_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);

create table public.mod_actions (
  id uuid primary key default gen_random_uuid(),
  subspace_id uuid not null references public.subspaces(id) on delete cascade,
  moderator_id uuid not null references public.profiles(id) on delete cascade,
  action text not null,
  target_type text not null,
  target_id uuid,
  reason text,
  created_at timestamptz not null default now()
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  type text not null,
  title text not null,
  body text not null default '',
  target_url text not null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.drafts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  subspace_id uuid references public.subspaces(id) on delete set null,
  type public.post_type not null default 'text',
  title text,
  body_json jsonb not null default '{"type":"doc","content":[]}'::jsonb,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_preferences (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  theme public.theme_preference not null default 'dark',
  compact_mode boolean not null default true,
  low_data_mode boolean not null default true,
  reduce_motion boolean not null default false,
  autoplay_embeds boolean not null default false,
  default_feed_sort text not null default 'best',
  content_density text not null default 'compact' check (content_density in ('compact', 'comfortable')),
  notification_settings jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table public.app_changelog (
  id uuid primary key default gen_random_uuid(),
  version text not null,
  title text not null,
  body text not null,
  created_at timestamptz not null default now()
);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('avatars', 'avatars', true, 1048576, array['image/png', 'image/jpeg', 'image/webp']),
  ('banners', 'banners', true, 3145728, array['image/png', 'image/jpeg', 'image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create or replace function private.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_touch_updated_at before update on public.profiles
for each row execute function private.touch_updated_at();
create trigger subspaces_touch_updated_at before update on public.subspaces
for each row execute function private.touch_updated_at();
create trigger posts_touch_updated_at before update on public.posts
for each row execute function private.touch_updated_at();
create trigger comments_touch_updated_at before update on public.comments
for each row execute function private.touch_updated_at();
create trigger drafts_touch_updated_at before update on public.drafts
for each row execute function private.touch_updated_at();
create trigger user_preferences_touch_updated_at before update on public.user_preferences
for each row execute function private.touch_updated_at();

create or replace function private.enforce_subspace_spaces_max_3()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  existing_count integer;
begin
  if tg_op = 'INSERT' then
    select count(*) into existing_count
    from public.subspace_spaces
    where subspace_id = new.subspace_id;
  else
    select count(*) into existing_count
    from public.subspace_spaces
    where subspace_id = new.subspace_id
      and space_id <> old.space_id;
  end if;

  if existing_count >= 3 then
    raise exception 'A subspace can belong to at most 3 spaces.';
  end if;

  return new;
end;
$$;

create trigger subspace_spaces_max_3
before insert or update on public.subspace_spaces
for each row execute function private.enforce_subspace_spaces_max_3();

create or replace function private.enforce_subspace_subjects_max_8()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  existing_count integer;
begin
  if tg_op = 'INSERT' then
    select count(*) into existing_count
    from public.subspace_subjects
    where subspace_id = new.subspace_id;
  else
    select count(*) into existing_count
    from public.subspace_subjects
    where subspace_id = new.subspace_id
      and subject <> old.subject;
  end if;

  if existing_count >= 8 then
    raise exception 'A subspace can have at most 8 subject tags.';
  end if;

  return new;
end;
$$;

create trigger subspace_subjects_max_8
before insert or update on public.subspace_subjects
for each row execute function private.enforce_subspace_subjects_max_8();

create or replace function private.is_admin(p_user_id uuid)
returns boolean
language sql
security definer
set search_path = public, pg_temp
stable
as $$
  select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') in ('admin', 'staff', 'service_role');
$$;

create or replace function private.is_subspace_member(p_user_id uuid, p_subspace_id uuid)
returns boolean
language sql
security definer
set search_path = public, pg_temp
stable
as $$
  select exists (
    select 1
    from public.subspace_members sm
    where sm.user_id = p_user_id
      and sm.subspace_id = p_subspace_id
      and sm.status = 'active'
      and sm.role in ('member', 'mod', 'owner')
  );
$$;

create or replace function private.is_subspace_moderator(p_user_id uuid, p_subspace_id uuid)
returns boolean
language sql
security definer
set search_path = public, pg_temp
stable
as $$
  select exists (
    select 1
    from public.subspaces s
    where s.id = p_subspace_id
      and s.owner_id = p_user_id
  )
  or exists (
    select 1
    from public.subspace_members sm
    where sm.subspace_id = p_subspace_id
      and sm.user_id = p_user_id
      and sm.status = 'active'
      and sm.role in ('mod', 'owner')
  )
  or exists (
    select 1
    from public.subspace_moderators m
    where m.subspace_id = p_subspace_id
      and m.user_id = p_user_id
  );
$$;

create or replace function private.is_blocked_from_subspace(p_user_id uuid, p_subspace_id uuid)
returns boolean
language sql
security definer
set search_path = public, pg_temp
stable
as $$
  select exists (
    select 1 from public.blocked_subspaces bs
    where bs.user_id = p_user_id and bs.subspace_id = p_subspace_id
  )
  or exists (
    select 1
    from public.blocked_spaces bs
    join public.subspace_spaces ss on ss.space_id = bs.space_id
    where bs.user_id = p_user_id and ss.subspace_id = p_subspace_id
  );
$$;

create or replace function private.can_view_subspace(p_user_id uuid, p_subspace_id uuid)
returns boolean
language sql
security definer
set search_path = public, pg_temp
stable
as $$
  select p_user_id is not null
    and not private.is_blocked_from_subspace(p_user_id, p_subspace_id)
    and exists (
      select 1
      from public.subspaces s
      where s.id = p_subspace_id
        and (
          s.visibility in ('public', 'restricted')
          or private.is_subspace_member(p_user_id, p_subspace_id)
          or private.is_subspace_moderator(p_user_id, p_subspace_id)
        )
    );
$$;

create or replace function private.can_moderate_subspace(p_user_id uuid, p_subspace_id uuid)
returns boolean
language sql
security definer
set search_path = public, pg_temp
stable
as $$
  select p_user_id is not null
    and (
      private.is_admin(p_user_id)
      or private.is_subspace_moderator(p_user_id, p_subspace_id)
    );
$$;

create or replace function private.can_post_to_subspace(p_user_id uuid, p_subspace_id uuid)
returns boolean
language sql
security definer
set search_path = public, pg_temp
stable
as $$
  select p_user_id is not null
    and private.can_view_subspace(p_user_id, p_subspace_id)
    and not exists (
      select 1
      from public.subspace_members sm
      where sm.subspace_id = p_subspace_id
        and sm.user_id = p_user_id
        and sm.status in ('muted', 'banned')
    )
    and exists (
      select 1
      from public.subspaces s
      where s.id = p_subspace_id
        and (
          private.can_moderate_subspace(p_user_id, p_subspace_id)
          or (
            s.posting_mode = 'open'
            and (
              s.visibility = 'public'
              or private.is_subspace_member(p_user_id, p_subspace_id)
            )
          )
          or (
            s.posting_mode = 'approval_required'
            and private.is_subspace_member(p_user_id, p_subspace_id)
          )
        )
    );
$$;

create or replace function private.can_submit_post_status(p_user_id uuid, p_subspace_id uuid, p_status public.post_status)
returns boolean
language sql
security definer
set search_path = public, pg_temp
stable
as $$
  select private.can_post_to_subspace(p_user_id, p_subspace_id)
    and exists (
      select 1
      from public.subspaces s
      where s.id = p_subspace_id
        and (
          p_status = 'draft'
          or private.can_moderate_subspace(p_user_id, p_subspace_id)
          or (s.posting_mode = 'approval_required' and p_status = 'pending')
          or (s.posting_mode = 'open' and p_status in ('published', 'pending'))
        )
    );
$$;

create or replace function private.can_view_post(p_user_id uuid, p_post_id uuid)
returns boolean
language sql
security definer
set search_path = public, pg_temp
stable
as $$
  select exists (
    select 1
    from public.posts p
    where p.id = p_post_id
      and (
        (p.status = 'published' and private.can_view_subspace(p_user_id, p.subspace_id))
        or p.author_id = p_user_id
        or private.can_moderate_subspace(p_user_id, p.subspace_id)
      )
  );
$$;

create or replace function private.can_vote_target(p_user_id uuid, p_target_type public.vote_target_type, p_target_id uuid)
returns boolean
language sql
security definer
set search_path = public, pg_temp
stable
as $$
  select case
    when p_target_type = 'post' then exists (
      select 1 from public.posts p
      where p.id = p_target_id
        and p.author_id <> p_user_id
        and p.status = 'published'
        and private.can_view_subspace(p_user_id, p.subspace_id)
    )
    when p_target_type = 'comment' then exists (
      select 1
      from public.comments c
      join public.posts p on p.id = c.post_id
      where c.id = p_target_id
        and c.author_id <> p_user_id
        and c.status = 'published'
        and p.status = 'published'
        and private.can_view_subspace(p_user_id, p.subspace_id)
    )
    else false
  end;
$$;

create or replace function private.can_read_report(p_user_id uuid, p_target_type public.report_target_type, p_target_id uuid)
returns boolean
language sql
security definer
set search_path = public, pg_temp
stable
as $$
  select private.is_admin(p_user_id)
    or case
      when p_target_type = 'post' then exists (
        select 1 from public.posts p
        where p.id = p_target_id
          and private.can_moderate_subspace(p_user_id, p.subspace_id)
      )
      when p_target_type = 'comment' then exists (
        select 1
        from public.comments c
        join public.posts p on p.id = c.post_id
        where c.id = p_target_id
          and private.can_moderate_subspace(p_user_id, p.subspace_id)
      )
      when p_target_type = 'subspace' then private.can_moderate_subspace(p_user_id, p_target_id)
      else false
    end;
$$;

create or replace function private.update_post_score()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  affected_post uuid;
begin
  if coalesce(new.target_type, old.target_type) <> 'post' then
    return coalesce(new, old);
  end if;

  affected_post := coalesce(new.target_id, old.target_id);

  update public.posts
  set score = coalesce((
    select sum(v.value)::integer
    from public.votes v
    where v.target_type = 'post' and v.target_id = affected_post
  ), 0)
  where id = affected_post;

  return coalesce(new, old);
end;
$$;

create or replace function private.update_comment_score()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  affected_comment uuid;
begin
  if coalesce(new.target_type, old.target_type) <> 'comment' then
    return coalesce(new, old);
  end if;

  affected_comment := coalesce(new.target_id, old.target_id);

  update public.comments
  set score = coalesce((
    select sum(v.value)::integer
    from public.votes v
    where v.target_type = 'comment' and v.target_id = affected_comment
  ), 0)
  where id = affected_comment;

  return coalesce(new, old);
end;
$$;

create or replace function private.update_aura_for_vote()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  delta integer := coalesce(new.value, 0) - coalesce(old.value, 0);
  recipient uuid;
begin
  if tg_op = 'DELETE' then
    delta := 0 - old.value;
  end if;

  if coalesce(new.target_type, old.target_type) = 'post' then
    select author_id into recipient
    from public.posts
    where id = coalesce(new.target_id, old.target_id);
  elsif coalesce(new.target_type, old.target_type) = 'comment' then
    select author_id into recipient
    from public.comments
    where id = coalesce(new.target_id, old.target_id);
  end if;

  if recipient is not null and recipient <> coalesce(new.user_id, old.user_id) and delta <> 0 then
    update public.profiles
    set aura = greatest(0, aura + delta)
    where id = recipient;
  end if;

  return coalesce(new, old);
end;
$$;

create trigger votes_update_post_score
after insert or update or delete on public.votes
for each row execute function private.update_post_score();

create trigger votes_update_comment_score
after insert or update or delete on public.votes
for each row execute function private.update_comment_score();

create trigger votes_update_aura
after insert or update or delete on public.votes
for each row execute function private.update_aura_for_vote();

create or replace function public.increment_post_view(p_post_id uuid)
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  next_count integer;
begin
  if not private.can_view_post(auth.uid(), p_post_id) then
    raise exception 'Not allowed to view this post.';
  end if;

  update public.posts
  set views_count = views_count + 1
  where id = p_post_id
  returning views_count into next_count;

  return next_count;
end;
$$;

create or replace function public.get_home_feed(
  p_user_id uuid default auth.uid(),
  p_sort text default 'best',
  p_cursor timestamptz default null,
  p_limit integer default 25
)
returns table (
  post_id uuid,
  subspace_id uuid,
  subspace_slug text,
  subspace_name text,
  author_id uuid,
  username text,
  display_name text,
  type public.post_type,
  title text,
  body_json jsonb,
  flair_id uuid,
  flair_name text,
  status public.post_status,
  solved boolean,
  pinned boolean,
  locked boolean,
  views_count integer,
  score integer,
  comment_count bigint,
  created_at timestamptz,
  updated_at timestamptz,
  rank_score double precision
)
language sql
security definer
set search_path = public, pg_temp
stable
as $$
  with viewer as (
    select case
      when p_user_id = auth.uid() or private.is_admin(auth.uid()) then p_user_id
      else auth.uid()
    end as id
  ),
  base as (
    select
      p.id as post_id,
      p.subspace_id,
      s.slug as subspace_slug,
      s.name as subspace_name,
      p.author_id,
      pr.username,
      pr.display_name,
      p.type,
      p.title,
      p.body_json,
      p.flair_id,
      pf.name as flair_name,
      p.status,
      p.solved,
      p.pinned,
      p.locked,
      p.views_count,
      p.score,
      count(distinct c.id) filter (where c.status = 'published') as comment_count,
      p.created_at,
      p.updated_at,
      (
        p.score::double precision
        + (count(distinct c.id) filter (where c.status = 'published'))::double precision * 1.5
        + max(case when fu.following_user_id is not null then 15 else 0 end)
        + max(case when sf.subspace_id is not null then 20 else 0 end)
        + max(case when spf.space_id is not null then 8 else 0 end)
        + case when p.pinned then 30 else 0 end
      ) / power(greatest(extract(epoch from (now() - p.created_at)) / 3600, 1) + 2, 1.15) as rank_score,
      max(case when fu.following_user_id is not null then 1 else 0 end) as followed_user_rank,
      max(case when sf.subspace_id is not null then 1 else 0 end) as followed_subspace_rank
    from viewer v
    join public.posts p on true
    join public.subspaces s on s.id = p.subspace_id
    join public.profiles pr on pr.id = p.author_id
    left join public.comments c on c.post_id = p.id
    left join public.post_flairs pf on pf.id = p.flair_id
    left join public.follows fu on fu.follower_id = v.id and fu.following_user_id = p.author_id
    left join public.subspace_follows sf on sf.user_id = v.id and sf.subspace_id = p.subspace_id
    left join public.subspace_spaces ss on ss.subspace_id = p.subspace_id
    left join public.space_follows spf on spf.user_id = v.id and spf.space_id = ss.space_id
    where p.status = 'published'
      and (p_cursor is null or p.created_at < p_cursor)
      and private.can_view_subspace(v.id, p.subspace_id)
      and not exists (select 1 from public.blocked_users bu where bu.blocker_id = v.id and bu.blocked_id = p.author_id)
      and not exists (select 1 from public.blocked_subspaces bs where bs.user_id = v.id and bs.subspace_id = p.subspace_id)
      and not exists (
        select 1
        from public.blocked_spaces bspace
        join public.subspace_spaces bss on bss.space_id = bspace.space_id
        where bspace.user_id = v.id and bss.subspace_id = p.subspace_id
      )
      and not exists (
        select 1
        from public.blocked_categories bc
        left join public.subspace_subjects subj on subj.subspace_id = p.subspace_id
        where bc.user_id = v.id
          and (bc.category = subj.subject or bc.category = pf.name)
      )
      and (
        p_sort <> 'unanswered'
        or (p.type = 'question' and p.solved = false and not exists (select 1 from public.comments uc where uc.post_id = p.id and uc.status = 'published'))
      )
      and (
        p_sort <> 'saved'
        or exists (select 1 from public.saved_posts saved where saved.user_id = v.id and saved.post_id = p.id)
      )
    group by p.id, s.slug, s.name, pr.username, pr.display_name, pf.name
  )
    select
    post_id,
    subspace_id,
    subspace_slug,
    subspace_name,
    author_id,
    username,
    display_name,
    type,
    title,
    body_json,
    flair_id,
    flair_name,
    status,
    solved,
    pinned,
    locked,
    views_count,
    score,
    comment_count,
    created_at,
    updated_at,
    rank_score
  from base
  order by
    case when p_sort = 'new' then extract(epoch from created_at) end desc,
    case when p_sort = 'top' then score end desc,
    case when p_sort = 'following' then (followed_user_rank + followed_subspace_rank) end desc,
    case when p_sort in ('best', 'hot', 'following', 'saved', 'unanswered') then rank_score end desc,
    created_at desc,
    post_id desc
  limit least(greatest(p_limit, 1), 50);
$$;

create or replace function public.get_subspace_feed(
  p_user_id uuid default auth.uid(),
  p_subspace_slug text default null,
  p_sort text default 'best',
  p_cursor timestamptz default null,
  p_limit integer default 25
)
returns table (
  post_id uuid,
  subspace_id uuid,
  subspace_slug text,
  subspace_name text,
  author_id uuid,
  username text,
  display_name text,
  type public.post_type,
  title text,
  body_json jsonb,
  flair_id uuid,
  flair_name text,
  status public.post_status,
  solved boolean,
  pinned boolean,
  locked boolean,
  views_count integer,
  score integer,
  comment_count bigint,
  created_at timestamptz,
  updated_at timestamptz,
  rank_score double precision
)
language sql
security definer
set search_path = public, pg_temp
stable
as $$
  select hf.*
  from public.get_home_feed(p_user_id, p_sort, p_cursor, p_limit) hf
  where hf.subspace_slug = p_subspace_slug;
$$;

revoke execute on all functions in schema private from public, anon, authenticated;
grant execute on all functions in schema private to authenticated, service_role;

revoke execute on function public.increment_post_view(uuid) from public, anon;
revoke execute on function public.get_home_feed(uuid, text, timestamptz, integer) from public, anon;
revoke execute on function public.get_subspace_feed(uuid, text, text, timestamptz, integer) from public, anon;
grant execute on function public.increment_post_view(uuid) to authenticated, service_role;
grant execute on function public.get_home_feed(uuid, text, timestamptz, integer) to authenticated, service_role;
grant execute on function public.get_subspace_feed(uuid, text, text, timestamptz, integer) to authenticated, service_role;

alter table public.profiles enable row level security;
alter table public.spaces enable row level security;
alter table public.subspaces enable row level security;
alter table public.subspace_spaces enable row level security;
alter table public.subspace_subjects enable row level security;
alter table public.subspace_members enable row level security;
alter table public.subspace_moderators enable row level security;
alter table public.join_requests enable row level security;
alter table public.post_flairs enable row level security;
alter table public.posts enable row level security;
alter table public.post_embeds enable row level security;
alter table public.embed_metadata_cache enable row level security;
alter table public.resource_meta enable row level security;
alter table public.comments enable row level security;
alter table public.votes enable row level security;
alter table public.saved_posts enable row level security;
alter table public.hidden_posts enable row level security;
alter table public.follows enable row level security;
alter table public.subspace_follows enable row level security;
alter table public.space_follows enable row level security;
alter table public.subspace_user_flairs enable row level security;
alter table public.blocked_users enable row level security;
alter table public.blocked_spaces enable row level security;
alter table public.blocked_subspaces enable row level security;
alter table public.blocked_categories enable row level security;
alter table public.blocked_flairs enable row level security;
alter table public.reports enable row level security;
alter table public.mod_actions enable row level security;
alter table public.notifications enable row level security;
alter table public.drafts enable row level security;
alter table public.user_preferences enable row level security;
alter table public.app_changelog enable row level security;

create policy "public avatar reads" on storage.objects for select using (bucket_id in ('avatars', 'banners'));
create policy "users upload own avatars" on storage.objects for insert to authenticated with check (bucket_id in ('avatars', 'banners') and owner = auth.uid());
create policy "users update own avatars" on storage.objects for update to authenticated using (bucket_id in ('avatars', 'banners') and owner = auth.uid());
create policy "users delete own avatars" on storage.objects for delete to authenticated using (bucket_id in ('avatars', 'banners') and owner = auth.uid());

create policy "profiles visible to authenticated users" on public.profiles for select to authenticated using (true);
create policy "users insert own profile" on public.profiles for insert to authenticated with check (id = auth.uid());
create policy "users update own profile" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create policy "spaces visible unless blocked" on public.spaces for select to authenticated using (
  not exists (select 1 from public.blocked_spaces bs where bs.user_id = auth.uid() and bs.space_id = id)
);

create policy "subspaces visible through private helper" on public.subspaces for select to authenticated using (
  private.can_view_subspace(auth.uid(), id)
);
create policy "users create owned subspaces" on public.subspaces for insert to authenticated with check (owner_id = auth.uid());
create policy "mods update subspaces" on public.subspaces for update to authenticated using (private.can_moderate_subspace(auth.uid(), id)) with check (private.can_moderate_subspace(auth.uid(), id));
create policy "owners delete subspaces" on public.subspaces for delete to authenticated using (owner_id = auth.uid() or private.is_admin(auth.uid()));

create policy "subspace spaces visible with subspace" on public.subspace_spaces for select to authenticated using (private.can_view_subspace(auth.uid(), subspace_id));
create policy "mods manage subspace spaces" on public.subspace_spaces for all to authenticated using (private.can_moderate_subspace(auth.uid(), subspace_id)) with check (private.can_moderate_subspace(auth.uid(), subspace_id));

create policy "subspace subjects visible with subspace" on public.subspace_subjects for select to authenticated using (private.can_view_subspace(auth.uid(), subspace_id));
create policy "mods manage subspace subjects" on public.subspace_subjects for all to authenticated using (private.can_moderate_subspace(auth.uid(), subspace_id)) with check (private.can_moderate_subspace(auth.uid(), subspace_id));

create policy "members visible to self or mods" on public.subspace_members for select to authenticated using (user_id = auth.uid() or private.can_moderate_subspace(auth.uid(), subspace_id));
create policy "users insert own pending membership" on public.subspace_members for insert to authenticated with check (user_id = auth.uid() or private.can_moderate_subspace(auth.uid(), subspace_id));
create policy "mods update members" on public.subspace_members for update to authenticated using (private.can_moderate_subspace(auth.uid(), subspace_id)) with check (private.can_moderate_subspace(auth.uid(), subspace_id));
create policy "mods delete members" on public.subspace_members for delete to authenticated using (private.can_moderate_subspace(auth.uid(), subspace_id));

create policy "moderators visible to mods or self" on public.subspace_moderators for select to authenticated using (user_id = auth.uid() or private.can_moderate_subspace(auth.uid(), subspace_id));
create policy "mods manage moderators" on public.subspace_moderators for all to authenticated using (private.can_moderate_subspace(auth.uid(), subspace_id)) with check (private.can_moderate_subspace(auth.uid(), subspace_id));

create policy "join requests visible to requester or mods" on public.join_requests for select to authenticated using (user_id = auth.uid() or private.can_moderate_subspace(auth.uid(), subspace_id));
create policy "users create own join requests" on public.join_requests for insert to authenticated with check (user_id = auth.uid());
create policy "mods review join requests" on public.join_requests for update to authenticated using (private.can_moderate_subspace(auth.uid(), subspace_id)) with check (private.can_moderate_subspace(auth.uid(), subspace_id));

create policy "flairs visible with subspace" on public.post_flairs for select to authenticated using (private.can_view_subspace(auth.uid(), subspace_id));
create policy "mods manage flairs" on public.post_flairs for all to authenticated using (private.can_moderate_subspace(auth.uid(), subspace_id)) with check (private.can_moderate_subspace(auth.uid(), subspace_id));

create policy "posts visible if allowed" on public.posts for select to authenticated using (
  private.can_view_post(auth.uid(), id)
);
create policy "users insert posts in allowed subspaces" on public.posts for insert to authenticated with check (
  author_id = auth.uid()
  and private.can_submit_post_status(auth.uid(), subspace_id, status)
);
create policy "authors update own unlocked posts or mods update subspace posts" on public.posts for update to authenticated using (
  private.can_moderate_subspace(auth.uid(), subspace_id)
  or (author_id = auth.uid() and locked = false and status <> 'removed')
) with check (
  private.can_moderate_subspace(auth.uid(), subspace_id)
  or (author_id = auth.uid() and locked = false and status <> 'removed')
);
create policy "authors delete own unlocked posts or mods delete subspace posts" on public.posts for delete to authenticated using (
  private.can_moderate_subspace(auth.uid(), subspace_id)
  or (author_id = auth.uid() and locked = false and status <> 'removed')
);

create policy "embeds visible with post" on public.post_embeds for select to authenticated using (private.can_view_post(auth.uid(), post_id));
create policy "authors or mods manage embeds" on public.post_embeds for all to authenticated using (
  exists (select 1 from public.posts p where p.id = post_id and (p.author_id = auth.uid() or private.can_moderate_subspace(auth.uid(), p.subspace_id)))
) with check (
  exists (select 1 from public.posts p where p.id = post_id and (p.author_id = auth.uid() or private.can_moderate_subspace(auth.uid(), p.subspace_id)))
);

create policy "authenticated users read embed metadata cache" on public.embed_metadata_cache for select to authenticated using (true);
create policy "service role manages embed metadata cache" on public.embed_metadata_cache for all to service_role using (true) with check (true);

create policy "resources visible with post" on public.resource_meta for select to authenticated using (private.can_view_post(auth.uid(), post_id));
create policy "authors or mods manage resources" on public.resource_meta for all to authenticated using (
  exists (select 1 from public.posts p where p.id = post_id and (p.author_id = auth.uid() or private.can_moderate_subspace(auth.uid(), p.subspace_id)))
) with check (
  exists (select 1 from public.posts p where p.id = post_id and (p.author_id = auth.uid() or private.can_moderate_subspace(auth.uid(), p.subspace_id)))
);

create policy "comments visible with post" on public.comments for select to authenticated using (
  status = 'published' and private.can_view_post(auth.uid(), post_id)
);
create policy "users comment on unlocked visible posts" on public.comments for insert to authenticated with check (
  author_id = auth.uid()
  and exists (select 1 from public.posts p where p.id = post_id and p.locked = false and p.status = 'published' and private.can_view_subspace(auth.uid(), p.subspace_id))
);
create policy "authors update own comments or mods remove comments" on public.comments for update to authenticated using (
  author_id = auth.uid()
  or exists (select 1 from public.posts p where p.id = post_id and private.can_moderate_subspace(auth.uid(), p.subspace_id))
) with check (
  author_id = auth.uid()
  or exists (select 1 from public.posts p where p.id = post_id and private.can_moderate_subspace(auth.uid(), p.subspace_id))
);
create policy "authors delete own comments or mods delete comments" on public.comments for delete to authenticated using (
  author_id = auth.uid()
  or exists (select 1 from public.posts p where p.id = post_id and private.can_moderate_subspace(auth.uid(), p.subspace_id))
);

create policy "users view own votes" on public.votes for select to authenticated using (user_id = auth.uid());
create policy "users insert own visible target votes" on public.votes for insert to authenticated with check (user_id = auth.uid() and private.can_vote_target(auth.uid(), target_type, target_id));
create policy "users update own visible target votes" on public.votes for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid() and private.can_vote_target(auth.uid(), target_type, target_id));
create policy "users delete own votes" on public.votes for delete to authenticated using (user_id = auth.uid());

create policy "users manage own saved posts" on public.saved_posts for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid() and private.can_view_post(auth.uid(), post_id));
create policy "users manage own hidden posts" on public.hidden_posts for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid() and private.can_view_post(auth.uid(), post_id));
create policy "users manage own follows" on public.follows for all to authenticated using (follower_id = auth.uid()) with check (follower_id = auth.uid());
create policy "users manage own subspace follows" on public.subspace_follows for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid() and private.can_view_subspace(auth.uid(), subspace_id));
create policy "users manage own space follows" on public.space_follows for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "user flairs visible with subspace" on public.subspace_user_flairs for select to authenticated using (private.can_view_subspace(auth.uid(), subspace_id));
create policy "mods manage user flairs" on public.subspace_user_flairs for all to authenticated using (private.can_moderate_subspace(auth.uid(), subspace_id)) with check (private.can_moderate_subspace(auth.uid(), subspace_id));
create policy "users manage own blocked users" on public.blocked_users for all to authenticated using (blocker_id = auth.uid()) with check (blocker_id = auth.uid());
create policy "users manage own blocked spaces" on public.blocked_spaces for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "users manage own blocked subspaces" on public.blocked_subspaces for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "users manage own blocked categories" on public.blocked_categories for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "users manage own blocked flairs" on public.blocked_flairs for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "authenticated users insert reports" on public.reports for insert to authenticated with check (reporter_id = auth.uid());
create policy "mods and admins read reports" on public.reports for select to authenticated using (private.can_read_report(auth.uid(), target_type, target_id));
create policy "mods and admins update reports" on public.reports for update to authenticated using (private.can_read_report(auth.uid(), target_type, target_id)) with check (private.can_read_report(auth.uid(), target_type, target_id));

create policy "mods read mod actions" on public.mod_actions for select to authenticated using (private.can_moderate_subspace(auth.uid(), subspace_id));
create policy "mods insert mod actions" on public.mod_actions for insert to authenticated with check (moderator_id = auth.uid() and private.can_moderate_subspace(auth.uid(), subspace_id));

create policy "users manage own notifications" on public.notifications for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "users manage own drafts" on public.drafts for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "users manage own preferences" on public.user_preferences for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "authenticated users read changelog" on public.app_changelog for select to authenticated using (true);

create index profiles_username_idx on public.profiles (username);
create index spaces_slug_idx on public.spaces (slug);
create index subspaces_slug_idx on public.subspaces (slug);
create index subspaces_owner_idx on public.subspaces (owner_id);
create index subspace_members_user_idx on public.subspace_members (user_id, status);
create index subspace_moderators_user_idx on public.subspace_moderators (user_id);
create index join_requests_subspace_status_idx on public.join_requests (subspace_id, status, created_at desc);
create unique index join_requests_pending_user_idx on public.join_requests (subspace_id, user_id) where status = 'pending';
create index posts_subspace_created_idx on public.posts (subspace_id, created_at desc, id desc);
create index posts_author_created_idx on public.posts (author_id, created_at desc);
create index posts_status_score_idx on public.posts (status, score desc, created_at desc);
create index post_embeds_post_idx on public.post_embeds (post_id);
create index embed_metadata_cache_expires_idx on public.embed_metadata_cache (expires_at);
create index comments_post_created_idx on public.comments (post_id, created_at, id);
create index comments_parent_idx on public.comments (parent_id);
create index votes_target_idx on public.votes (target_type, target_id);
create index saved_posts_user_created_idx on public.saved_posts (user_id, created_at desc);
create index hidden_posts_user_created_idx on public.hidden_posts (user_id, created_at desc);
create index follows_following_idx on public.follows (following_user_id);
create index subspace_follows_subspace_idx on public.subspace_follows (subspace_id);
create index space_follows_space_idx on public.space_follows (space_id);
create index reports_target_idx on public.reports (target_type, target_id, status);
create index notifications_user_read_idx on public.notifications (user_id, read, created_at desc);
