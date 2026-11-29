# Architectuur

## In één zin

Een losse Next.js-webapp (frontend en server in één project) die als enige met
een Supabase-database praat. De WordPress-site unboundmedia.nl wordt alleen
gemeten en nooit door deze app aangeroepen of gewijzigd.

## De drie lagen

```
┌──────────────────────┐     ┌───────────────────────────┐     ┌──────────────────────────┐
│  Browser (jij)       │     │  Next.js-server           │     │  Supabase                │
│                      │     │                           │     │                          │
│  HTML-pagina's       │ ──▶ │  proxy.ts  (poortwachter) │ ──▶ │  Auth  (wie ben je?)     │
│  formulieren         │     │  pagina's  (server)       │     │  PostgreSQL + RLS        │
│                      │ ◀── │  Server Actions (opslaan) │ ◀── │  (wat mag je zien?)      │
└──────────────────────┘     └───────────────────────────┘     └──────────────────────────┘
```

1. **Browser.** Toont pagina's en verstuurt formulieren. Bevat geen geheimen.
2. **Next.js-server.** Bouwt de pagina's, controleert of je bent ingelogd en
   valideert alle invoer met Zod voordat er iets naar de database gaat.
3. **Supabase.** Beheert accounts (Auth) en bewaart de gegevens in een gewone
   PostgreSQL-database. Row Level Security (RLS) zorgt dat de database zelf
   weigert wat niet van jou is.

## Wat gebeurt er als je een project aanmaakt?

1. Je vult het formulier op `/projecten` in en klikt op **Project aanmaken**.
2. De browser stuurt het formulier naar de **Server Action** `createProject`
   (`src/app/(app)/projecten/actions.ts`). Een Server Action is een functie
   die op de server draait maar die je vanuit een formulier kunt aanroepen.
   Onder de motorkap is het een gewoon API-verzoek (HTTP POST).
3. `requireUser()` controleert je inlogbewijs (een JWT in een cookie).
4. `parseProjectForm()` controleert de invoer en maakt het domein netjes
   (`https://www.Unboundmedia.nl/` wordt `unboundmedia.nl`).
5. De Supabase-client stuurt een `insert` naar de **Supabase Data API**, met jouw
   inlogbewijs erbij. Supabase zet dat om in SQL.
6. PostgreSQL vult `owner_id` zelf in met jouw gebruikers-id en controleert de
   RLS-regel "Eigen projecten aanmaken". Klopt alles, dan wordt de rij
   opgeslagen.
7. Je wordt doorgestuurd naar `/projecten/<id>`.

## De beveiliging in lagen

| Laag | Waar | Wat het doet |
| --- | --- | --- |
| 1. Poortwachter | `src/proxy.ts` → `src/lib/supabase/proxy.ts` | Ververst de sessie en stuurt niet-ingelogde bezoekers naar `/login` |
| 2. Pagina en actie | `requireUser()` in `src/lib/auth.ts` | Elke afgeschermde pagina en elke Server Action controleert opnieuw |
| 3. Invoer | `src/lib/validation/` (Zod) | Alleen geldige, begrensde invoer gaat door |
| 4. Database | RLS-policies in de migratie | Zelfs met een fout in laag 1 tot 3 krijg je geen gegevens van een ander |

Laag 4 is de belangrijkste: die blijft werken, ook als we later een API, n8n of
een tweede app aansluiten.

## Mappenstructuur

```
src/
  proxy.ts                    Poortwachter: draait vóór elk verzoek
  app/
    layout.tsx                HTML-basis (taal nl, metadata, geen indexering)
    globals.css               Huisstijl als design tokens (Tailwind)
    login/                    Loginpagina + Server Actions inloggen/uitloggen
    (app)/                    Alles hieronder is afgeschermd
      layout.tsx              App-shell: zijbalk + werkvlak
      page.tsx                Overzicht (dashboard)
      projecten/              Lijst, formulier, detailpagina, Server Action
      metingen/ prompts/ ...  Tijdelijke pagina's voor latere blokken
  components/                 Herbruikbare UI-onderdelen
  lib/
    env.ts                    Leest de omgevingsvariabelen
    routes.ts                 Welke pagina's openbaar zijn; veilige doorverwijzing
    auth.ts                   requireUser()
    supabase/                 Supabase-clients voor server en proxy
    data/                     Data Access Layer: alle databasevragen
    validation/               Zod-schema's voor invoer
supabase/
  migrations/                 SQL-bestanden die de database opbouwen, op volgorde
tests/
  rls/                        Test die RLS tegen een echte PostgreSQL controleert
docs/                         Deze documentatie
```

`(app)` tussen haakjes is een *route group*: de map groepeert pagina's onder
één layout, maar komt niet in de URL. `/projecten` is dus gewoon `/projecten`.

## Waar komen latere onderdelen?

- **Nieuwe tabellen** (blok 2): elk een eigen migratie in `supabase/migrations/`,
  met `project_id` en RLS via het eigenaarschap van het project.
- **KPI's** (blok 5): SQL-views in een migratie, berekend uit ruwe metingen.
  Niet opgeslagen, dus altijd reproduceerbaar.
- **AI-API's en n8n** (fase 2): server-side, achter een eigen adapterlaag in
  `src/lib/`. Sleutels alleen in server-omgevingsvariabelen.
