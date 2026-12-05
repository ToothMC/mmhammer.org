-- Haarprofil – Datenbankschema für Supabase (Region: EU / Frankfurt).
-- Im Supabase-Dashboard unter "SQL Editor" einmal ausführen.

create extension if not exists citext;

create table if not exists public.leads (
  id              uuid primary key default gen_random_uuid(),
  created_at      timestamptz not null default now(),
  email           citext not null,
  first_name      text,
  answers         jsonb not null,
  profile_code    text not null,
  source          text,
  result_sent_at  timestamptz
);

create index if not exists leads_email_idx   on public.leads (email);
create index if not exists leads_created_idx on public.leads (created_at);

create table if not exists public.consents (
  id            uuid primary key default gen_random_uuid(),
  lead_id       uuid not null references public.leads(id) on delete cascade,
  kind          text not null check (kind in ('service', 'marketing')),
  consent_text  text not null,                 -- Wortlaut, den die Person gesehen hat
  granted_at    timestamptz not null default now(),
  ip            inet,
  user_agent    text,
  doi_token     text unique,                   -- SHA-256 des Tokens, nicht der Token selbst
  confirmed_at  timestamptz
);

create index if not exists consents_lead_idx     on public.consents (lead_id);
create index if not exists consents_ip_time_idx  on public.consents (ip, granted_at);

-- RLS an, KEINE Policy: Aus dem Browser (anon/authenticated) geht nichts.
-- Zugriff nur über die API-Routen mit dem Service-Role-/Secret-Key.
alter table public.leads    enable row level security;
alter table public.consents enable row level security;

revoke all on public.leads, public.consents from anon, authenticated;
