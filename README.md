# Unbound Intelligence

Een intern onderzoeks- en monitoringplatform van Unboundmedia. Het meet hoe
zichtbaar een merk is in AI-zoekmachines (ChatGPT Search, Perplexity, Google AI
Overviews, Gemini en meer) en vergelijkt dat met concurrenten. unboundmedia.nl
is het eerste proefproject.

Dit is **blok 1: het fundament**. Wat er nu werkt:

- Inloggen met e-mail en wachtwoord (Supabase Auth). Registreren kan niet.
- Een afgeschermde app met de vaste zijbalk in de Unboundmedia-huisstijl.
- De eerste databasetabel, `projects`, beveiligd met Row Level Security.
- Een scherm om een project aan te maken en te bekijken.
- Tests: invoercontrole, veilige doorverwijzing en een RLS-test die aantoont
  dat een andere gebruiker jouw project niet ziet.

Meer lezen:

| Document | Waarover |
| --- | --- |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Hoe de onderdelen samenhangen, met een plaatje van één verzoek |
| [docs/DATABASE.md](docs/DATABASE.md) | Uitleg over databases, SQL, migraties, RLS en API's, aan de hand van deze app |
| [docs/DECISIONS.md](docs/DECISIONS.md) | Welke keuzes we maakten en waarom |
| [CLAUDE.md](CLAUDE.md) | Werkafspraken voor AI-assistenten die aan deze code werken |

---

## Aan de slag (eenmalig, ongeveer 45 minuten)

Je hebt nodig: een computer met **Node.js 20.9 of nieuwer** (check met
`node -v` in een terminal), **Git**, en je **Supabase-account**.

### Stap 1. Code ophalen en installeren

```bash
git clone https://github.com/unboundmedianl/unbound-intellegence.git
cd unbound-intellegence
npm install
```

`npm install` downloadt alle bouwstenen (Next.js, Supabase-client en zo
verder) naar de map `node_modules`. Die map staat niet in Git.

### Stap 2. Een Supabase-project aanmaken

1. Log in op [supabase.com](https://supabase.com) en klik op **New project**.
2. Naam: `unbound-intelligence`. Kies een sterk databasewachtwoord en bewaar
   het in je wachtwoordmanager (je hebt het zelden nodig, maar kwijt is lastig).
3. Regio: kies een **EU-regio** (bijvoorbeeld Frankfurt of Amsterdam). Dan
   blijven de gegevens in de EU.
4. Plan: **Free**. Er wordt niets betaald.

### Stap 3. De sleutels invullen in `.env.local`

1. Kopieer het voorbeeldbestand:
   ```bash
   cp .env.example .env.local
   ```
   (Op Windows in de Verkenner: kopieer `.env.example` en hernoem de kopie naar
   `.env.local`.)
2. Open in Supabase je project en klik bovenaan op **Connect** (of ga naar
   **Project Settings → API Keys**). Je ziet daar:
   - de **Project URL**, zoiets als `https://abcdefgh.supabase.co`;
   - de **Publishable key**, die begint met `sb_publishable_`.
3. Plak ze in `.env.local`:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://abcdefgh.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   ```

> **Welke sleutel wel en welke niet?** De *publishable key* mag in de browser
> terechtkomen: hij geeft alleen toegang tot wat de beveiligingsregels (RLS)
> toestaan. De **secret key** (of oude *service_role key*) omzeilt alle regels.
> Die gebruiken we in blok 1 niet, en hij komt nooit in `.env.local` met
> `NEXT_PUBLIC_` ervoor, nooit in Git en nooit in een chat.

`.env.local` staat in `.gitignore`, dus Git negeert dit bestand. Controleer
dat gerust met `git status`: het mag daar niet tussen staan.

### Stap 4. De database inrichten (de migratie draaien)

1. Open in Supabase **SQL Editor** en klik op **New query**.
2. Open in deze repository het bestand
   `supabase/migrations/20261129090000_create_projects.sql`, kopieer de hele
   inhoud en plak die in de SQL Editor.
3. Klik op **Run**. Je zou "Success. No rows returned" moeten zien.
4. Controleer in **Table Editor** dat de tabel `projects` er staat, met het
   label **RLS enabled**.

Draai een migratie maar één keer. Later leer je de Supabase CLI gebruiken
(`supabase db push`), die bijhoudt welke migraties al gedraaid zijn. Zie
[docs/DATABASE.md](docs/DATABASE.md).

### Stap 5. Je account aanmaken en registratie uitzetten

1. **Authentication → Sign In / Providers**: zet **Allow new users to sign up**
   uit. Zo kan niemand anders een account maken.
2. **Authentication → Users → Add user → Create new user**: vul je eigen
   e-mailadres en een sterk wachtwoord in en vink **Auto Confirm User** aan.

(De precieze menunamen in Supabase veranderen soms een beetje. Zoek naar
"sign up" en "Add user" als je ze niet direct ziet.)

**Lettertype (optioneel, wel mooier):** kopieer de General Sans-bestanden uit
je WordPress-thema naar `public/fonts/`. Welke bestandsnamen precies: zie
[public/fonts/README.md](public/fonts/README.md). Zonder die bestanden werkt
alles, maar met een systeemlettertype.

### Stap 6. Starten

```bash
npm run dev
```

Open <http://localhost:3000>. Je wordt doorgestuurd naar de loginpagina. Log in
met het account uit stap 5 en maak je eerste project aan, bijvoorbeeld
*Unboundmedia* met domein `unboundmedia.nl`.

Stoppen doe je met `Ctrl + C` in de terminal.

---

## Handige commando's

| Commando | Wat het doet |
| --- | --- |
| `npm run dev` | Start de app lokaal met automatisch herladen |
| `npm run build` | Bouwt de app zoals hij later online draait (vangt fouten) |
| `npm run lint` | Controleert de code op veelgemaakte fouten |
| `npm run typecheck` | Controleert de TypeScript-types |
| `npm test` | Draait alle tests (de RLS-test wordt overgeslagen zonder testdatabase) |
| `npm run test:rls` | Draait alleen de RLS-test (zie hieronder) |

### De RLS-test zelf draaien (optioneel)

De RLS-test bewijst dat gebruiker B het project van gebruiker A niet kan zien,
wijzigen of verwijderen. Hij heeft een **lege** PostgreSQL-database nodig, want
hij maakt tabellen aan en gooit ze weer weg. Gebruik hiervoor nooit je echte
Supabase-database.

Heb je Docker, dan is dit de snelste manier:

```bash
docker run --rm -d --name ui-test-db -e POSTGRES_PASSWORD=postgres -p 5433:5432 postgres:16
TEST_DATABASE_URL=postgres://postgres:postgres@localhost:5433/postgres npm run test:rls
docker stop ui-test-db
```

## Wat er (nog) niet in zit

Bewust niet in blok 1: deploy naar internet, merken en concurrenten, prompts,
metingen, export en grafieken. Die volgen in blok 2 tot en met 6 van het
[MVP-voorstel](https://claude.ai/artifact/DR9MVPdD772URSNjD1vCdS). Hosting komt
later op Netlify of Cloudflare (gratis plan), niet op Vercel; zie
[docs/DECISIONS.md](docs/DECISIONS.md).
