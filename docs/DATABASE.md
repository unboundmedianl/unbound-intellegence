# Databases en API's, uitgelegd met deze app

Dit document legt de begrippen uit die je in dit project tegenkomt, steeds met
een voorbeeld uit de eigen code. Lees het in stukjes; het groeit mee met elk
bouwblok.

## 1. Wat is een relationele database?

Een database is een verzameling **tabellen**. Een tabel lijkt op een
spreadsheet: elke **kolom** heeft een vaste naam en een vast type, en elke
**rij** is één ding. In onze tabel `projects` is elke rij één project.

| id | owner_id | name | primary_domain | status |
| --- | --- | --- | --- | --- |
| 3f2a… | 9c1e… | Unboundmedia | unboundmedia.nl | actief |

Het verschil met een spreadsheet:

- **Types en regels worden afgedwongen.** Je kunt geen tekst in een datumkolom
  zetten, en een `check` weigert bijvoorbeeld een status die niet bestaat.
- **Relaties.** Tabellen verwijzen naar elkaar. `owner_id` verwijst naar de
  gebruikerstabel van Supabase. In blok 2 krijgt elke merk-rij een `project_id`
  die naar `projects.id` verwijst. Zo hangt alles netjes onder een project.

"Relationeel" betekent precies dat: gegevens in losse tabellen, verbonden via
sleutels, in plaats van alles in één groot blad te herhalen.

## 2. Sleutels

- **Primary key** (`id`): de unieke code van een rij. Wij gebruiken een
  **uuid**, een lange willekeurige code zoals `3f2a9b10-…`. Die is niet te
  raden, in tegenstelling tot 1, 2, 3.
- **Foreign key** (`owner_id references auth.users (id)`): een verwijzing naar
  een rij in een andere tabel. De database bewaakt dat die rij bestaat.
  `on delete cascade` betekent: verdwijnt de gebruiker, dan verdwijnen zijn
  projecten mee.

## 3. SQL in vier woorden

SQL is de taal waarmee je met de database praat. Bijna alles is een van deze
vier:

```sql
select name, primary_domain from projects where status = 'actief';  -- lezen
insert into projects (name, primary_domain) values ('Test', 'test.nl'); -- toevoegen
update projects set status = 'gepauzeerd' where id = '3f2a…';         -- wijzigen
delete from projects where id = '3f2a…';                              -- verwijderen
```

Probeer het zelf in de Supabase **SQL Editor**. Let op: de SQL Editor draait
als beheerder en **negeert RLS**. Wat je daar ziet, is dus alles.

## 4. Migraties

Een **migratie** is een SQL-bestand dat de database één stap verder brengt,
bijvoorbeeld "maak tabel `projects`". De bestanden staan in
`supabase/migrations/` en beginnen met datum en tijd, zodat de volgorde altijd
duidelijk is.

Spelregels:

1. Draai elke migratie precies één keer, in volgorde.
2. Pas een migratie die al gedraaid is **nooit** aan. Wil je iets veranderen,
   schrijf dan een nieuwe migratie (bijvoorbeeld "voeg kolom X toe").
3. Zo kun je de database altijd opnieuw opbouwen uit Git: handig voor tests,
   een tweede omgeving of een verhuizing.

Nu plak je de migratie nog met de hand in de SQL Editor. Vanaf blok 2 raad ik de
**Supabase CLI** aan: `supabase link` koppelt je project en `supabase db push`
draait alleen de migraties die nog niet gedraaid zijn.

## 5. De tabel `projects`, regel voor regel

Zie `supabase/migrations/20261129090000_create_projects.sql`.

- `id uuid primary key default gen_random_uuid()`: de database maakt zelf een
  unieke code aan.
- `owner_id uuid not null default auth.uid()`: de database vult zelf in wie er
  ingelogd is. De app hoeft (en mag) dat niet mee te sturen.
- `check (char_length(btrim(name)) between 1 and 120)`: een naam is nooit leeg
  en nooit langer dan 120 tekens. De app controleert dit ook al, maar de
  database is het laatste slot op de deur.
- `status text ... check (status in ('actief', 'gepauzeerd', 'gearchiveerd'))`:
  alleen deze drie waarden zijn toegestaan.
- `created_at` / `updated_at`: wanneer gemaakt en laatst gewijzigd. Een
  **trigger** (`projects_set_updated_at`) werkt `updated_at` automatisch bij.
- `create index projects_owner_id_idx`: een **index** is als het register
  achterin een boek. Zonder index moet de database alle rijen doorlopen om jouw
  projecten te vinden; met index springt hij er direct naartoe.

## 6. Row Level Security (RLS)

Normaal geldt: wie bij een tabel mag, ziet alle rijen. Met **RLS** controleert
de database per rij of jij hem mag zien of wijzigen. Staat RLS aan en is er geen
regel die iets toestaat, dan zie je **niets**. Dat heet "standaard dicht".

Onze regel voor lezen:

```sql
create policy "Eigen projecten bekijken"
  on public.projects for select
  to authenticated
  using (owner_id = (select auth.uid()));
```

Lees: "ingelogde gebruikers mogen rijen lezen waarvan `owner_id` gelijk is aan
hun eigen id". `auth.uid()` haalt dat id uit je inlogbewijs.

- `using (...)` geldt voor rijen die al bestaan (lezen, wijzigen, verwijderen).
- `with check (...)` geldt voor rijen die je wegschrijft (toevoegen, wijzigen).
  Zo kun je geen project op naam van een ander zetten.

Daarom staat er in de code nergens `where owner_id = ...`: de database filtert
zelf. De RLS-test in `tests/rls/` bewijst dat gebruiker B het project van A niet
ziet, niet kan wijzigen en niet kan verwijderen.

**Rollen.** Supabase kent `anon` (niet ingelogd) en `authenticated`
(ingelogd). Met `revoke all ... from anon` krijgen niet-ingelogde bezoekers
helemaal geen toegang tot de tabel, zelfs niet om te proberen.

## 7. Wat is een API?

Een **API** is een afgesproken manier waarop twee programma's met elkaar
praten, meestal via **HTTP**: hetzelfde protocol als je browser.

Een HTTP-verzoek heeft:

- een **methode**: `GET` (lezen), `POST` (toevoegen), `PATCH` (wijzigen),
  `DELETE` (verwijderen);
- een **adres** (URL);
- **headers**, bijvoorbeeld je inlogbewijs;
- soms een **body** met gegevens, meestal in **JSON**.

Het antwoord heeft een **statuscode** (`200` gelukt, `401` niet ingelogd,
`404` niet gevonden, `500` serverfout) en meestal JSON.

### Supabase heeft een API die je niet zelf hoeft te bouwen

Supabase maakt voor elke tabel automatisch een API (de **Data API**, gebouwd op
PostgREST). Als de app dit doet:

```ts
supabase.from("projects").insert({ name: "Unboundmedia", primary_domain: "unboundmedia.nl" })
```

stuurt de Supabase-client eigenlijk dit verzoek:

```
POST https://<jouw-project>.supabase.co/rest/v1/projects
apikey: sb_publishable_...
Authorization: Bearer <jouw inlogbewijs (JWT)>
Content-Type: application/json

{"name":"Unboundmedia","primary_domain":"unboundmedia.nl"}
```

Supabase zet dat om in een `insert` in SQL, uitgevoerd **als jij**, dus met
jouw RLS-regels. Dit is precies het soort verzoek dat je later in n8n met een
HTTP-node maakt.

### En de Server Actions?

Een Server Action (zoals `createProject`) is ook een API: Next.js maakt er een
`POST`-adres van dat het formulier aanroept. Daarom controleert elke Server
Action zelf opnieuw of je bent ingelogd en of de invoer klopt. Ga er bij een API
altijd van uit dat iemand hem rechtstreeks kan aanroepen, buiten je formulier
om.

### JWT, het inlogbewijs

Na het inloggen krijg je van Supabase een **JWT** (JSON Web Token): een stukje
tekst met daarin je gebruikers-id en een verloopdatum, digitaal ondertekend door
Supabase. Het staat in een cookie. Omdat het ondertekend is, kan niemand het
aanpassen zonder dat de handtekening ongeldig wordt. `getClaims()` controleert
die handtekening.

## 8. Oefeningen (optioneel)

1. Maak in de app een project aan en zoek het op in de **Table Editor**. Kijk
   welke `owner_id` er staat en vergelijk die met je id onder
   **Authentication → Users**.
2. Draai in de SQL Editor:
   `select name, created_at from projects order by created_at desc;`
3. Probeer in de SQL Editor een project met status `'weg'` toe te voegen en lees
   de foutmelding. Welke `check` houdt je tegen?
4. Open in je browser de ontwikkelaarstools (F12), tabblad **Netwerk**, en maak
   een project aan. Zoek het `POST`-verzoek van het formulier. (Het verzoek naar
   Supabase zie je hier niet: dat doet de server, niet je browser.)
