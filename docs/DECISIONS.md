# Besluiten

Een kort logboek van belangrijke keuzes. Per besluit: wat, waarom, en wat we
afwezen. Verander je een besluit, voeg dan een nieuw besluit toe dat het oude
vervangt, zodat de geschiedenis leesbaar blijft.

---

## 1. Losse webapp, los van WordPress (29-11-2026)

**Besluit.** Unbound Intelligence is een aparte Next.js-app met Supabase, niet
een WordPress-plugin.

**Waarom.** De productiesite blijft ongemoeid; een fout in het lab kan
unboundmedia.nl niet raken. Next.js en TypeScript worden door AI-codeassistenten
het best ondersteund. Supabase is gewone PostgreSQL, dus de data is altijd te
exporteren en te verhuizen.

**Afgewezen.** WordPress-plugin (koppelt het lab aan de productiesite en PHP),
Airtable/Notion (zwak in relaties en statistiek).

## 2. Hosting op Netlify of Cloudflare, niet op Vercel of Cloud86 (29-11-2026)

**Besluit.** De app gaat later op het gratis plan van Netlify of Cloudflare.
Cloud86 blijft voor WordPress en DNS.

**Waarom.** Vercel Hobby is officieel alleen voor niet-commercieel gebruik. Het
goedkoopste Cloud86-pakket draait geen Node.js. Er wordt in blok 1 nog niets
gedeployed; de app draait lokaal.

## 3. Supabase Auth met e-mail en wachtwoord, registratie uit (29-11-2026)

**Besluit.** Eén account (Renier), handmatig aangemaakt in Supabase. Geen
registratiepagina in de app en "Allow new users to sign up" uit in Supabase.

**Waarom.** Minder aanvalsoppervlak. Klantaccounts komen pas in fase 4.

**Nog te doen.** MFA (tweestapsverificatie) aanzetten voor dit account zodra de
app online staat.

## 4. Next.js 16 zonder Cache Components (29-11-2026)

**Besluit.** `cacheComponents` staat uit (de standaard van `create-next-app`
zette hem aan).

**Waarom.** Elke pagina hangt achter een login en is dus persoonlijk. Met Cache
Components moet elk stuk dat de sessie leest in een `<Suspense>`-blok en moet
je nadenken over drie soorten cache. Dat levert hier weinig snelheid op en
maakt de code lastiger te leren en te debuggen. We kunnen het later aanzetten
als een pagina echt traag blijkt.

## 5. `proxy.ts` als eerste, niet als enige controle (29-11-2026)

**Besluit.** `proxy.ts` (in Next.js 16 de nieuwe naam voor middleware) stuurt
niet-ingelogde bezoekers door, maar elke pagina en Server Action roept daarnaast
zelf `requireUser()` aan, en RLS is de laatste verdedigingslinie.

**Waarom.** Next.js raadt af om alleen op de proxy te vertrouwen. Een Server
Action is een los aan te roepen API-adres.

## 6. `getClaims()` in plaats van `getSession()` (29-11-2026)

**Besluit.** Op de server bepalen we wie je bent met `supabase.auth.getClaims()`.

**Waarom.** `getSession()` leest alleen de cookie en controleert de handtekening
niet; een vervalste cookie zou dan werken. `getClaims()` controleert het
inlogbewijs wel.

## 7. RLS op elke tabel, `owner_id` gevuld door de database (29-11-2026)

**Besluit.** Elke tabel krijgt RLS met policies per actie (select, insert,
update, delete), alleen voor de rol `authenticated`. `owner_id` heeft
`default auth.uid()`, dus de app stuurt het nooit mee.

**Waarom.** De app kan zich niet vergissen in de eigenaar, en een aanvaller kan
geen rij op naam van een ander aanmaken. Latere tabellen hangen onder een
project en erven het eigenaarschap via `project_id`, zodat klanttoegang in fase
4 een policy-wijziging is en geen herbouw.

## 8. Publishable key in plaats van anon key (29-11-2026)

**Besluit.** We gebruiken de nieuwe `sb_publishable_...`-sleutel. De oude anon
key werkt ook (de code valt erop terug via `NEXT_PUBLIC_SUPABASE_ANON_KEY`).

**Waarom.** Supabase raadt de nieuwe sleutels aan; ze zijn los in te trekken
zonder dat alle sessies vervallen.

## 9. Huisstijl als Tailwind-tokens, lettertype niet in Git (29-11-2026)

**Besluit.** Kleuren uit het WordPress-thema staan als tokens in
`src/app/globals.css`. General Sans wordt zelf gehost uit `public/fonts/`, maar
de bestanden zitten (nog) niet in de repository.

**Waarom.** De fontbestanden konden vanuit de bouwomgeving niet worden
opgehaald. Renier kopieert ze uit het eigen thema. Lime gebruiken we alleen als
vlak of op donker, omdat lime op wit niet genoeg contrast heeft voor tekst
(WCAG 2.2 AA).

## 10. Tests: Vitest, plus een RLS-test tegen echte PostgreSQL (29-11-2026)

**Besluit.** Unit-tests met Vitest. De RLS-test draait de echte migratie op een
lege PostgreSQL-database en bootst de paar Supabase-onderdelen na die daar
ontbreken (`auth.uid()`, rollen `anon` en `authenticated`).

**Waarom.** Zo testen we de beveiligingsregels zelf, niet een nagemaakte versie
ervan, zonder dat er een Supabase-project of Docker-stack van Supabase nodig is.
Playwright-tests voor de kernflows volgen in blok 3, als er echte flows zijn.
