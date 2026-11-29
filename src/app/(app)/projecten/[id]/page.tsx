import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/page-header";
import { getProject } from "@/lib/data/projects";
import { StatusBadge } from "../status-badge";

export const metadata: Metadata = { title: "Project" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const dateFormat = new Intl.DateTimeFormat("nl-NL", {
  dateStyle: "long",
  timeStyle: "short",
  timeZone: "Europe/Amsterdam",
});

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();

  // Bestaat het project niet, of is het van iemand anders? Dan geeft RLS niets terug
  // en tonen we "niet gevonden". We verraden dus niet eens dát het bestaat.
  const project = await getProject(id);
  if (!project) notFound();

  return (
    <>
      <p className="mb-4 text-sm">
        <Link href="/projecten" className="text-signal-blue underline-offset-4 hover:underline">
          ← Alle projecten
        </Link>
      </p>
      <PageHeader title={project.name} intro={project.description ?? undefined} />

      <dl className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2">
        {[
          ["Primair domein", project.primary_domain],
          ["Status", <StatusBadge key="s" status={project.status} />],
          ["Aangemaakt", dateFormat.format(new Date(project.created_at))],
          ["Laatst gewijzigd", dateFormat.format(new Date(project.updated_at))],
        ].map(([label, value]) => (
          <div key={label as string} className="bg-paper px-5 py-4">
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="mt-1 font-medium">{value}</dd>
          </div>
        ))}
      </dl>

      <p className="mt-6 text-sm text-muted">
        Bewerken, merken, domeinen, diensten en regio&apos;s toevoegen komt in blok 2.
      </p>
    </>
  );
}
