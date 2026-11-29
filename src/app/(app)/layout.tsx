import Link from "next/link";
import { Logo } from "@/components/logo";
import { NavLinks } from "@/components/nav-links";
import { requireUser } from "@/lib/auth";
import { listProjects } from "@/lib/data/projects";
import { signOut } from "../login/actions";

/**
 * De app-shell: vaste donkere zijbalk links, werkvlak rechts.
 * Alles in de map (app) valt hieronder en is alleen bereikbaar na inloggen.
 */
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const projects = await listProjects();
  const current = projects[0];

  return (
    <div className="min-h-screen lg:flex">
      <a
        href="#inhoud"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-lime focus:px-4 focus:py-2 focus:text-ink"
      >
        Naar de inhoud
      </a>

      <aside className="on-dark flex flex-col bg-ink text-paper lg:fixed lg:inset-y-0 lg:w-72">
        <div className="px-5 py-5">
          <Link href="/" className="rounded">
            <Logo />
          </Link>
        </div>

        <div className="px-3">
          <Link
            href="/projecten"
            className="block rounded-lg border border-line-dark bg-ink-2 px-3 py-2.5 hover:border-muted"
          >
            <span className="block text-xs uppercase tracking-wide text-muted-2">Project</span>
            <span className="block truncate text-sm font-medium">
              {current ? current.name : "Nog geen project"}
            </span>
            <span className="sr-only">, projecten beheren</span>
          </Link>
        </div>

        <nav aria-label="Hoofdmenu" className="mt-6 flex-1 px-3">
          <NavLinks />
        </nav>

        <div className="border-t border-line-dark px-5 py-4 text-sm">
          <p className="truncate text-muted-2" title={user.email ?? undefined}>
            {user.email}
          </p>
          <form action={signOut}>
            <button type="submit" className="mt-1 rounded text-paper-2 underline-offset-4 hover:text-lime hover:underline">
              Uitloggen
            </button>
          </form>
        </div>
      </aside>

      <main id="inhoud" tabIndex={-1} className="flex-1 lg:ml-72">
        <div className="mx-auto max-w-5xl px-6 py-8 lg:px-10 lg:py-10">{children}</div>
      </main>
    </div>
  );
}
