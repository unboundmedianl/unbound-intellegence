import { PageHeader } from "./page-header";

/** Tijdelijke pagina voor onderdelen die in een later bouwblok komen. */
export function ComingSoon({
  title,
  block,
  children,
}: {
  title: string;
  block: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <PageHeader title={title} />
      <section className="rounded-xl border border-dashed border-line bg-paper p-6">
        <p className="mb-2 inline-block rounded-full bg-ink px-3 py-1 text-xs font-medium text-lime">
          Komt in {block}
        </p>
        <div className="max-w-2xl space-y-2 text-muted">{children}</div>
      </section>
    </>
  );
}
