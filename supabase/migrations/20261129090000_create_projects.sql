-- =============================================================================
-- Migratie 1: de tabel `projects`
-- =============================================================================
-- Een migratie is een SQL-bestand dat de database één stap verder brengt.
-- Migraties draai je in volgorde en nooit twee keer. Wil je later iets
-- veranderen, dan schrijf je een NIEUWE migratie in plaats van deze aan te passen.
-- Uitleg per regel: docs/DATABASE.md
-- =============================================================================

-- 1. De tabel --------------------------------------------------------------
create table public.projects (
  -- Unieke sleutel (primary key). uuid = lange willekeurige code, niet te raden.
  id             uuid primary key default gen_random_uuid(),

  -- Van wie is dit project? Verwijst naar de ingebouwde Supabase-gebruikerstabel.
  -- default auth.uid() = vul automatisch de ingelogde gebruiker in.
  -- on delete cascade = verwijder je de gebruiker, dan verdwijnen zijn projecten mee.
  owner_id       uuid not null default auth.uid()
                 references auth.users (id) on delete cascade,

  name           text not null
                 check (char_length(btrim(name)) between 1 and 120),

  -- Alleen de hostnaam, bijvoorbeeld 'unboundmedia.nl' (zonder https:// of pad).
  primary_domain text not null
                 check (primary_domain ~ '^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$'
                        and char_length(primary_domain) <= 253),

  description    text
                 check (description is null or char_length(description) <= 2000),

  status         text not null default 'actief'
                 check (status in ('actief', 'gepauzeerd', 'gearchiveerd')),

  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

comment on table public.projects is
  'Een onderzoeksproject: één website/merk dat we meten. Alles in latere tabellen hangt hieronder.';

-- Een index maakt zoeken op owner_id snel (dat doet elke beveiligingsregel).
create index projects_owner_id_idx on public.projects (owner_id);

-- 2. updated_at automatisch bijwerken --------------------------------------
-- Een trigger is een stukje code dat de database zelf uitvoert bij een wijziging.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger projects_set_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

-- 3. Beveiliging: Row Level Security (RLS) ---------------------------------
-- Met RLS aan is de tabel standaard DICHT: niemand ziet of wijzigt iets,
-- behalve wat de regels (policies) hieronder expliciet toestaan.
alter table public.projects enable row level security;

-- Wie mag überhaupt bij de tabel? Alleen ingelogde gebruikers ('authenticated').
-- Bezoekers zonder login ('anon') krijgen niets.
revoke all on table public.projects from anon;
grant select, insert, update, delete on table public.projects to authenticated;

-- (select auth.uid()) = het id van wie nu is ingelogd. De extra "select"
-- zorgt dat Postgres dit één keer per query uitrekent in plaats van per rij.
create policy "Eigen projecten bekijken"
  on public.projects for select
  to authenticated
  using (owner_id = (select auth.uid()));

create policy "Eigen projecten aanmaken"
  on public.projects for insert
  to authenticated
  with check (owner_id = (select auth.uid()));

create policy "Eigen projecten wijzigen"
  on public.projects for update
  to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

create policy "Eigen projecten verwijderen"
  on public.projects for delete
  to authenticated
  using (owner_id = (select auth.uid()));
