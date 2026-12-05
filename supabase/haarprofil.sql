-- Haarprofil – Datenbankschema für Supabase (Region: EU).
-- Eingespielt im Projekt "haarprofil" (eu-west-1) am 2026-12-05.
-- Für ein neues Projekt im Supabase-Dashboard unter "SQL Editor" einmal ausführen.

-- Erweiterungen gehören nicht ins öffentliche Schema (Supabase-Sicherheitsprüfung).
create schema if not exists extensions;
create extension if not exists citext with schema extensions;

create table if not exists public.leads (
  id              uuid primary key default gen_random_uuid(),
  created_at      timestamptz not null default now(),
  email           extensions.citext not null,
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

-- Nur nötig, wenn beim Anlegen "Enable RLS on new tables automatically" an war:
-- Supabase legt dafür public.rls_auto_enable() an, die sonst per API aufrufbar
-- gemeldet wird. Das Event-Trigger greift auch nach dem Entzug weiter.
do $$ begin
  if exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
             where n.nspname = 'public' and p.proname = 'rls_auto_enable') then
    revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
  end if;
end $$;
