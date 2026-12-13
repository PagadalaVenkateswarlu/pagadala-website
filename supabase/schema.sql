create extension if not exists pgcrypto;

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 2 and 120),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  summary text not null check (char_length(summary) between 10 and 500),
  explanation text not null check (char_length(explanation) between 20 and 10000),
  architecture text[] not null default '{}',
  tech_stack text[] not null default '{}',
  github_url text check (github_url is null or github_url ~ '^https?://'),
  featured boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.upcoming_projects (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 2 and 120),
  summary text not null check (char_length(summary) between 10 and 1000),
  status text not null default 'planned' check (status in ('planned', 'in_progress', 'completed')),
  target_quarter text check (target_quarter is null or char_length(target_quarter) <= 40),
  github_url text check (github_url is null or github_url ~ '^https?://'),
  created_at timestamptz not null default now()
);

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 2 and 120),
  description text not null default '' check (char_length(description) <= 500),
  file_name text not null check (char_length(file_name) between 1 and 255),
  storage_path text not null unique,
  mime_type text not null check (mime_type in ('application/pdf', 'text/markdown', 'text/plain')),
  size_bytes bigint not null check (size_bytes between 1 and 10485760),
  published boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.contact_inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 100),
  email text not null check (char_length(email) <= 254 and email ~* '^[A-Z0-9.!#$%&''*+/=?^_`{|}~-]+@[A-Z0-9.-]+\.[A-Z]{2,}$'),
  phone text check (phone is null or char_length(phone) between 7 and 40),
  company text check (company is null or char_length(company) <= 120),
  business_stage text check (business_stage is null or business_stage in ('individual', 'student', 'startup', 'small_business', 'established_company', 'other')),
  service_interest text not null default 'project_explanation' check (service_interest in ('project_explanation', 'full_stack_development', 'healthcare_software', 'ai_data', 'collaboration', 'other')),
  selected_project text not null check (char_length(selected_project) between 1 and 120),
  message text not null check (char_length(message) between 10 and 5000),
  status text not null default 'pending' check (status in ('pending', 'answered')),
  created_at timestamptz not null default now()
);

alter table public.contact_inquiries
  add column if not exists phone text check (phone is null or char_length(phone) between 7 and 40),
  add column if not exists company text check (company is null or char_length(company) <= 120),
  add column if not exists business_stage text check (business_stage is null or business_stage in ('individual', 'student', 'startup', 'small_business', 'established_company', 'other')),
  add column if not exists service_interest text not null default 'project_explanation'
    check (service_interest in ('project_explanation', 'full_stack_development', 'healthcare_software', 'ai_data', 'collaboration', 'other'));

create table if not exists public.contact_profile (
  id boolean primary key default true check (id is true),
  full_name text not null default 'Pagadala Venkateswara Reddy' check (char_length(full_name) between 2 and 100),
  headline text not null default 'Senior AI FullStack Engineer' check (char_length(headline) between 2 and 120),
  email text default 'Pagadalavenkateswarareddy97@gmail.com' check (email is null or (char_length(email) <= 254 and email ~* '^[A-Z0-9.!#$%&''*+/=?^_`{|}~-]+@[A-Z0-9.-]+\.[A-Z]{2,}$')),
  phone text default '+91 8639113469' check (phone is null or char_length(phone) between 7 and 40),
  linkedin_url text check (linkedin_url is null or linkedin_url ~* '^https?://(www\.)?linkedin\.com/'),
  response_time text not null default 'I typically reply within 1–2 business days.' check (char_length(response_time) between 2 and 160),
  updated_at timestamptz not null default now()
);

alter table public.contact_profile
  alter column full_name set default 'Pagadala Venkateswara Reddy',
  alter column headline set default 'Senior AI FullStack Engineer',
  alter column email set default 'Pagadalavenkateswarareddy97@gmail.com',
  alter column phone set default '+91 8639113469';

insert into public.contact_profile (id, full_name, email, phone)
values (true, 'Pagadala Venkateswara Reddy', 'Pagadalavenkateswarareddy97@gmail.com', '+91 8639113469')
on conflict (id) do nothing;

update public.contact_profile
set full_name = case
      when full_name = 'venkateswara Reddy' then 'Pagadala Venkateswara Reddy'
      else full_name
    end,
    headline = case
      when headline = 'Independent software engineer' then 'Senior AI FullStack Engineer'
      else headline
    end,
    email = case
      when email = 'venkat.python23@gmail.com' then 'Pagadalavenkateswarareddy97@gmail.com'
      else email
    end,
    phone = case
      when phone = '8639113469' then '+91 8639113469'
      else phone
    end,
    updated_at = now()
where id is true
  and (
    full_name = 'venkateswara Reddy'
    or headline = 'Independent software engineer'
    or email = 'venkat.python23@gmail.com'
    or phone = '8639113469'
  );

create index if not exists contact_inquiries_created_at_idx on public.contact_inquiries (created_at desc);
create index if not exists contact_inquiries_email_created_at_idx on public.contact_inquiries (lower(email), created_at desc);
create index if not exists projects_featured_created_at_idx on public.projects (featured, created_at desc);
create index if not exists documents_published_created_at_idx on public.documents (published, created_at desc);

create or replace function public.is_portfolio_admin()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);
$$;

create or replace function public.enforce_contact_inquiry_limits()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  recent_count integer;
begin
  new.name := btrim(new.name);
  new.email := lower(btrim(new.email));
  new.phone := nullif(btrim(coalesce(new.phone, '')), '');
  new.company := nullif(btrim(coalesce(new.company, '')), '');
  new.selected_project := btrim(new.selected_project);
  new.message := btrim(new.message);

  if char_length(new.name) not between 2 and 100
     or (new.phone is not null and char_length(new.phone) not between 7 and 40)
     or (new.company is not null and char_length(new.company) > 120)
     or (new.business_stage is not null and new.business_stage not in ('individual', 'student', 'startup', 'small_business', 'established_company', 'other'))
     or new.service_interest not in ('project_explanation', 'full_stack_development', 'healthcare_software', 'ai_data', 'collaboration', 'other')
     or char_length(new.selected_project) not between 1 and 120
     or char_length(new.message) not between 10 and 5000
     or new.email !~* '^[A-Z0-9.!#$%&''*+/=?^_`{|}~-]+@[A-Z0-9.-]+\.[A-Z]{2,}$' then
    raise exception 'Invalid inquiry data.';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(new.email, 0));
  select count(*) into recent_count
  from public.contact_inquiries
  where lower(email) = new.email
    and created_at > now() - interval '1 hour';
  if recent_count >= 5 then
    raise exception 'Inquiry rate limit exceeded.';
  end if;
  return new;
end;
$$;

drop trigger if exists contact_inquiries_rate_limit on public.contact_inquiries;
create trigger contact_inquiries_rate_limit
before insert on public.contact_inquiries
for each row execute function public.enforce_contact_inquiry_limits();

alter table public.projects enable row level security;
alter table public.upcoming_projects enable row level security;
alter table public.documents enable row level security;
alter table public.contact_inquiries enable row level security;
alter table public.contact_profile enable row level security;

drop policy if exists "Public can read featured projects" on public.projects;
create policy "Public can read featured projects" on public.projects
  for select to anon, authenticated using (featured = true);
drop policy if exists "Admins manage projects" on public.projects;
create policy "Admins manage projects" on public.projects
  for all to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());
drop policy if exists "Authenticated users can read projects" on public.projects;
create policy "Authenticated users can read projects" on public.projects
  for select to authenticated using (true);

drop policy if exists "Public can read roadmap" on public.upcoming_projects;
create policy "Public can read roadmap" on public.upcoming_projects
  for select to anon, authenticated using (true);
drop policy if exists "Admins manage roadmap" on public.upcoming_projects;
create policy "Admins manage roadmap" on public.upcoming_projects
  for all to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

drop policy if exists "Public can read published documents" on public.documents;
create policy "Public can read published documents" on public.documents
  for select to anon, authenticated using (published = true);
drop policy if exists "Admins manage documents" on public.documents;
create policy "Admins manage documents" on public.documents
  for all to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());
drop policy if exists "Authenticated users can read documents" on public.documents;
create policy "Authenticated users can read documents" on public.documents
  for select to authenticated using (true);

drop policy if exists "Public can submit inquiries" on public.contact_inquiries;
create policy "Public can submit inquiries" on public.contact_inquiries
  for insert to anon, authenticated with check (
    status = 'pending'
    and (phone is null or char_length(btrim(phone)) between 7 and 40)
    and (company is null or char_length(btrim(company)) <= 120)
    and (business_stage is null or business_stage in ('individual', 'student', 'startup', 'small_business', 'established_company', 'other'))
    and service_interest in ('project_explanation', 'full_stack_development', 'healthcare_software', 'ai_data', 'collaboration', 'other')
    and char_length(btrim(name)) between 2 and 100
    and char_length(btrim(selected_project)) between 1 and 120
    and char_length(btrim(message)) between 10 and 5000
    and char_length(btrim(email)) <= 254
    and btrim(email) ~* '^[A-Z0-9.!#$%&''*+/=?^_`{|}~-]+@[A-Z0-9.-]+\.[A-Z]{2,}$'
  );
drop policy if exists "Admins manage inquiries" on public.contact_inquiries;
create policy "Admins manage inquiries" on public.contact_inquiries
  for all to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());
drop policy if exists "Authenticated users can read inquiries" on public.contact_inquiries;
create policy "Authenticated users can read inquiries" on public.contact_inquiries
  for select to authenticated using (true);

drop policy if exists "Public can read contact profile" on public.contact_profile;
create policy "Public can read contact profile" on public.contact_profile
  for select to anon, authenticated using (true);
drop policy if exists "Admins manage contact profile" on public.contact_profile;
create policy "Admins manage contact profile" on public.contact_profile
  for all to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

grant select on public.projects, public.upcoming_projects, public.documents to anon, authenticated;
grant select on public.contact_profile to anon, authenticated;
grant insert on public.contact_inquiries to anon, authenticated;
grant select, insert, update, delete on public.projects, public.upcoming_projects, public.documents, public.contact_inquiries to authenticated;
grant insert, update, delete on public.contact_profile to authenticated;

insert into public.projects (
  title, slug, summary, explanation, architecture, tech_stack, github_url, featured
)
values (
  'Medicine application',
  'medicine-application',
  'A full-stack pharmacy and healthcare platform designed to make medicine discovery, ordering, and pharmacy operations more connected.',
  'The medicine application brings patient-facing discovery and ordering together with the operational workflows pharmacies need to manage products and fulfill orders. The system is structured around clear API boundaries, durable relational data, and an interface that keeps essential health-related tasks straightforward. Its architecture is designed to evolve as catalog, inventory, and delivery workflows grow.',
  array[
    'Responsive patient experience for browsing medicines and managing orders.',
    'Catalog and pharmacy workflows organized around relational product and availability data.',
    'A server-side API boundary for validated requests and protected operational actions.',
    'Authentication and role-aware access patterns for user and pharmacy workflows.'
  ],
  array['Next.js', 'React', 'TypeScript', 'PostgreSQL', 'Supabase', 'Tailwind CSS'],
  null,
  true
)
on conflict (slug) do nothing;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'documents',
  'documents',
  true,
  10485760,
  array['application/pdf', 'text/markdown', 'text/plain']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can read published vault files" on storage.objects;
create policy "Public can read published vault files" on storage.objects
  for select to anon, authenticated using (bucket_id = 'documents');
drop policy if exists "Admins upload vault files" on storage.objects;
create policy "Admins upload vault files" on storage.objects
  for insert to authenticated with check (bucket_id = 'documents' and public.is_portfolio_admin());
drop policy if exists "Admins update vault files" on storage.objects;
create policy "Admins update vault files" on storage.objects
  for update to authenticated using (bucket_id = 'documents' and public.is_portfolio_admin())
  with check (bucket_id = 'documents' and public.is_portfolio_admin());
drop policy if exists "Admins delete vault files" on storage.objects;
create policy "Admins delete vault files" on storage.objects
  for delete to authenticated using (bucket_id = 'documents' and public.is_portfolio_admin());
