/** Woordmerk. Vervang later door het officiële SVG-logo (logo-unboundmedia-licht.svg). */
export function Logo({ tone = "light" }: { tone?: "light" | "dark" }) {
  const text = tone === "light" ? "text-paper" : "text-ink";
  return (
    <span className={`inline-flex items-center gap-2 font-semibold tracking-tight ${text}`}>
      <span aria-hidden="true" className="inline-block h-3 w-3 rounded-full bg-lime" />
      <span>
        Unbound <span className="font-normal opacity-80">Intelligence</span>
      </span>
    </span>
  );
}
