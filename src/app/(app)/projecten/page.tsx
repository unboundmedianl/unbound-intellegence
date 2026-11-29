import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { listProjects } from "@/lib/data/projects";
import { ProjectForm } from "./project-form";
import { StatusBadge } from "./status-badge";

export const metadata: Metadata = { title: "Projecten" };

export default async function ProjectsPage() {
  const projects = await listProjects();

  return (
    <>
      <PageHeader
        title="Projecten"
        intro="Een project is één website of merk dat je meet. Je ziet hier alleen je eigen projecten."
      />

      <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
        <section aria-labelledby="lijst-titel">
          <h2 id="lijst-titel" className="mb-3 text-lg font-semibold">
            Jouw projecten <span className="font-normal text-muted">({projects.length})</span>
          </h2>
          {projects.length === 0 ? (
            <p className="rounded-xl border border-dashed border-line bg-paper p-6 text-muted">
              Nog geen projecten. Maak er rechts een aan.
            </p>
          ) : (
            <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-paper">
              {projects.map((project) => (
                <li key={project.id}>
                  <Link
                    href={`/projecten/${project.id}`}
                    className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-paper-3"
                  >
                    <span>
                      <span className="block font-medium">{project.name}</span>
                      <span className="block text-sm text-muted">{project.primary_domain}</span>
                    </span>
                    <StatusBadge status={project.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="nieuw-titel" className="rounded-xl border border-line bg-paper p-6">
          <h2 id="nieuw-titel" className="mb-4 text-lg font-semibold">
            Nieuw project
          </h2>
          <ProjectForm />
        </section>
      </div>
    </>
  );
}
