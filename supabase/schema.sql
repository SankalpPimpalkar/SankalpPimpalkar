-- Trigger helper with immutable search_path to satisfy Supabase security advisor
create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = pg_catalog.now();
  return new;
end;
$$;

-- 1. Singleton Profile & SEO settings
create table if not exists public.portfolio_profile (
  id smallint primary key default 1 check (id = 1),
  name text not null,
  role text not null,
  location text not null,
  email text not null,
  site_url text not null,
  summary text not null,
  resume_path text,
  image_path text,
  seo_title text not null,
  seo_description text not null,
  twitter_handle text not null default '',
  seo_keywords text[] not null default '{}',
  updated_at timestamptz not null default now()
);

-- 2. Header / Profile Links
create table if not exists public.portfolio_links (
  id bigint generated always as identity primary key,
  label text not null,
  href text not null,
  external boolean not null default false,
  is_resume boolean not null default false,
  sort_order integer not null default 0,
  is_visible boolean not null default true,
  updated_at timestamptz not null default now()
);

-- 3. Work Experience
create table if not exists public.portfolio_experience (
  id bigint generated always as identity primary key,
  company text not null,
  role text not null,
  period text not null,
  highlights text[] not null default '{}',
  sort_order integer not null default 0,
  is_visible boolean not null default true,
  updated_at timestamptz not null default now()
);

-- 4. Projects
create table if not exists public.portfolio_projects (
  id bigint generated always as identity primary key,
  name text not null,
  stack text not null,
  github_url text,
  live_url text,
  highlights text[] not null default '{}',
  sort_order integer not null default 0,
  is_visible boolean not null default true,
  updated_at timestamptz not null default now()
);

-- 5. Technical Skills
create table if not exists public.portfolio_skills (
  id bigint generated always as identity primary key,
  category text not null,
  items text not null,
  sort_order integer not null default 0,
  is_visible boolean not null default true,
  updated_at timestamptz not null default now()
);

-- 6. Education
create table if not exists public.portfolio_education (
  id bigint generated always as identity primary key,
  institution text not null,
  degree text not null,
  year text not null,
  sort_order integer not null default 0,
  is_visible boolean not null default true,
  updated_at timestamptz not null default now()
);

-- Partial sort indexes for public queries
create index if not exists idx_portfolio_links_visible_order
  on public.portfolio_links (sort_order, id) where is_visible = true;
create index if not exists idx_portfolio_experience_visible_order
  on public.portfolio_experience (sort_order, id) where is_visible = true;
create index if not exists idx_portfolio_projects_visible_order
  on public.portfolio_projects (sort_order, id) where is_visible = true;
create index if not exists idx_portfolio_skills_visible_order
  on public.portfolio_skills (sort_order, id) where is_visible = true;
create index if not exists idx_portfolio_education_visible_order
  on public.portfolio_education (sort_order, id) where is_visible = true;

-- updated_at triggers
create trigger set_portfolio_profile_updated_at
  before update on public.portfolio_profile
  for each row execute function public.set_updated_at();
create trigger set_portfolio_links_updated_at
  before update on public.portfolio_links
  for each row execute function public.set_updated_at();
create trigger set_portfolio_experience_updated_at
  before update on public.portfolio_experience
  for each row execute function public.set_updated_at();
create trigger set_portfolio_projects_updated_at
  before update on public.portfolio_projects
  for each row execute function public.set_updated_at();
create trigger set_portfolio_skills_updated_at
  before update on public.portfolio_skills
  for each row execute function public.set_updated_at();
create trigger set_portfolio_education_updated_at
  before update on public.portfolio_education
  for each row execute function public.set_updated_at();

-- Enable RLS on all tables
alter table public.portfolio_profile enable row level security;
alter table public.portfolio_links enable row level security;
alter table public.portfolio_experience enable row level security;
alter table public.portfolio_projects enable row level security;
alter table public.portfolio_skills enable row level security;
alter table public.portfolio_education enable row level security;

-- Explicit SELECT grants for Data API exposure
grant select on public.portfolio_profile to anon, authenticated;
grant select on public.portfolio_links to anon, authenticated;
grant select on public.portfolio_experience to anon, authenticated;
grant select on public.portfolio_projects to anon, authenticated;
grant select on public.portfolio_skills to anon, authenticated;
grant select on public.portfolio_education to anon, authenticated;

-- Public read-only RLS policies (using TO clause, never deprecated auth.role())
create policy "Public read portfolio_profile"
  on public.portfolio_profile for select
  to anon, authenticated
  using (id = 1);

create policy "Public read visible portfolio_links"
  on public.portfolio_links for select
  to anon, authenticated
  using (is_visible = true);

create policy "Public read visible portfolio_experience"
  on public.portfolio_experience for select
  to anon, authenticated
  using (is_visible = true);

create policy "Public read visible portfolio_projects"
  on public.portfolio_projects for select
  to anon, authenticated
  using (is_visible = true);

create policy "Public read visible portfolio_skills"
  on public.portfolio_skills for select
  to anon, authenticated
  using (is_visible = true);

create policy "Public read visible portfolio_education"
  on public.portfolio_education for select
  to anon, authenticated
  using (is_visible = true);

-- Public Storage bucket 'portfolio' (supports files/ and images/ directories)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'portfolio',
  'portfolio',
  true,
  20971520,
  array['application/pdf', 'image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/svg+xml']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "Public read portfolio files and images"
  on storage.objects for select
  to anon, authenticated
  using (
    bucket_id = 'portfolio'
    and (storage.foldername(name))[1] in ('files', 'images')
  );

-- Admin check helper: verifies Google OAuth JWT for sankalp.pimpalkar.dev@gmail.com
create or replace function public.is_portfolio_admin()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select
    (select auth.uid()) is not null
    and lower(coalesce((select auth.jwt()) ->> 'email', '')) = 'sankalp.pimpalkar.dev@gmail.com'
    and (
      coalesce((select auth.jwt()) -> 'app_metadata' ->> 'provider', '') = 'google'
      or coalesce((select auth.jwt()) -> 'app_metadata' -> 'providers', '[]'::jsonb) ? 'google'
    );
$$;

grant insert, update, delete on public.portfolio_profile to authenticated;
grant insert, update, delete on public.portfolio_links to authenticated;
grant insert, update, delete on public.portfolio_experience to authenticated;
grant insert, update, delete on public.portfolio_projects to authenticated;
grant insert, update, delete on public.portfolio_skills to authenticated;
grant insert, update, delete on public.portfolio_education to authenticated;
grant usage, select on all sequences in schema public to authenticated;

drop policy if exists "Public read visible portfolio_links" on public.portfolio_links;
create policy "Public or admin read portfolio_links"
  on public.portfolio_links for select
  to anon, authenticated
  using (is_visible = true or (select public.is_portfolio_admin()));

drop policy if exists "Public read visible portfolio_experience" on public.portfolio_experience;
create policy "Public or admin read portfolio_experience"
  on public.portfolio_experience for select
  to anon, authenticated
  using (is_visible = true or (select public.is_portfolio_admin()));

drop policy if exists "Public read visible portfolio_projects" on public.portfolio_projects;
create policy "Public or admin read portfolio_projects"
  on public.portfolio_projects for select
  to anon, authenticated
  using (is_visible = true or (select public.is_portfolio_admin()));

drop policy if exists "Public read visible portfolio_skills" on public.portfolio_skills;
create policy "Public or admin read portfolio_skills"
  on public.portfolio_skills for select
  to anon, authenticated
  using (is_visible = true or (select public.is_portfolio_admin()));

drop policy if exists "Public read visible portfolio_education" on public.portfolio_education;
create policy "Public or admin read portfolio_education"
  on public.portfolio_education for select
  to anon, authenticated
  using (is_visible = true or (select public.is_portfolio_admin()));

create policy "Admin insert portfolio_profile"
  on public.portfolio_profile for insert to authenticated
  with check (id = 1 and (select public.is_portfolio_admin()));
create policy "Admin update portfolio_profile"
  on public.portfolio_profile for update to authenticated
  using (id = 1 and (select public.is_portfolio_admin()))
  with check (id = 1 and (select public.is_portfolio_admin()));
create policy "Admin delete portfolio_profile"
  on public.portfolio_profile for delete to authenticated
  using (id = 1 and (select public.is_portfolio_admin()));

create policy "Admin insert portfolio_links"
  on public.portfolio_links for insert to authenticated
  with check ((select public.is_portfolio_admin()));
create policy "Admin update portfolio_links"
  on public.portfolio_links for update to authenticated
  using ((select public.is_portfolio_admin()))
  with check ((select public.is_portfolio_admin()));
create policy "Admin delete portfolio_links"
  on public.portfolio_links for delete to authenticated
  using ((select public.is_portfolio_admin()));

create policy "Admin insert portfolio_experience"
  on public.portfolio_experience for insert to authenticated
  with check ((select public.is_portfolio_admin()));
create policy "Admin update portfolio_experience"
  on public.portfolio_experience for update to authenticated
  using ((select public.is_portfolio_admin()))
  with check ((select public.is_portfolio_admin()));
create policy "Admin delete portfolio_experience"
  on public.portfolio_experience for delete to authenticated
  using ((select public.is_portfolio_admin()));

create policy "Admin insert portfolio_projects"
  on public.portfolio_projects for insert to authenticated
  with check ((select public.is_portfolio_admin()));
create policy "Admin update portfolio_projects"
  on public.portfolio_projects for update to authenticated
  using ((select public.is_portfolio_admin()))
  with check ((select public.is_portfolio_admin()));
create policy "Admin delete portfolio_projects"
  on public.portfolio_projects for delete to authenticated
  using ((select public.is_portfolio_admin()));

create policy "Admin insert portfolio_skills"
  on public.portfolio_skills for insert to authenticated
  with check ((select public.is_portfolio_admin()));
create policy "Admin update portfolio_skills"
  on public.portfolio_skills for update to authenticated
  using ((select public.is_portfolio_admin()))
  with check ((select public.is_portfolio_admin()));
create policy "Admin delete portfolio_skills"
  on public.portfolio_skills for delete to authenticated
  using ((select public.is_portfolio_admin()));

create policy "Admin insert portfolio_education"
  on public.portfolio_education for insert to authenticated
  with check ((select public.is_portfolio_admin()));
create policy "Admin update portfolio_education"
  on public.portfolio_education for update to authenticated
  using ((select public.is_portfolio_admin()))
  with check ((select public.is_portfolio_admin()));
create policy "Admin delete portfolio_education"
  on public.portfolio_education for delete to authenticated
  using ((select public.is_portfolio_admin()));

create policy "Admin insert portfolio files and images"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'portfolio'
    and (storage.foldername(name))[1] in ('files', 'images')
    and (select public.is_portfolio_admin())
  );

create policy "Admin update portfolio files and images"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'portfolio'
    and (storage.foldername(name))[1] in ('files', 'images')
    and (select public.is_portfolio_admin())
  )
  with check (
    bucket_id = 'portfolio'
    and (storage.foldername(name))[1] in ('files', 'images')
    and (select public.is_portfolio_admin())
  );

create policy "Admin delete portfolio files and images"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'portfolio'
    and (storage.foldername(name))[1] in ('files', 'images')
    and (select public.is_portfolio_admin())
  );
