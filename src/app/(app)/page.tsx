import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { listProjects } from "@/lib/data/projects";

export const metadata: Metadata = { title: "Overzicht" };

const KPIS = [
  { label: "Visibility rate", hint: "Genoemd in een antwoord" },
  { label: "Recommendation rate", hint: "Aanbevolen in een antwoord" },
  { label: "First recommendation rate", hint: "Als eerste aanbevolen" },
  { label: "Citation rate", hint: "Bron naar eigen domein" },
];

export default async function OverviewPage() {
  const projects = await listProjects();
  const current = projects[0];

  return (
    <>
      <PageHeader
        title="Overzicht"
        intro={
          current
            ? `Project ${current.name} (${current.primary_domain}).`
            : "Welkom. Begin met het aanmaken van je eerste project."
        }
      />

      {!current ? (
        <section className="on-dark mb-8 rounded-xl bg-ink p-6 text-paper">
          <h2 className="text-lg font-semibold">Eerste stap: maak een project aan</h2>
          <p className="mt-1 max-w-xl text-paper-2">
            Een project is de website die je meet, bijvoorbeeld unboundmedia.nl. Alle metingen
            komen straks onder een project te hangen.
          </p>
          <Link
            href="/projecten"
            className="mt-4 inline-block rounded-lg bg-lime px-4 py-2 font-medium text-ink hover:bg-lime-hover"
          >
            Project aanmaken
          </Link>
        </section>
      ) : null}

      <section aria-labelledby="kpi-titel">
        <h2 id="kpi-titel" className="mb-3 text-lg font-semibold">
          Kerncijfers
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {KPIS.map((kpi) => (
            <li key={kpi.label} className="rounded-xl border border-line bg-paper p-5">
              <p className="text-sm font-medium">{kpi.label}</p>
              <p className="mt-2 text-3xl font-semibold text-muted-2" aria-label="Nog geen waarde">
                –
              </p>
              <p className="mt-1 text-xs text-muted">{kpi.hint}</p>
              <p className="text-xs text-muted">n = 0</p>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-muted">
          Cijfers verschijnen zodra er geldige metingen zijn (blok 3 en 5). Bij elk percentage
          staat altijd het aantal metingen (n).
        </p>
      </section>
    </>
  );
}
