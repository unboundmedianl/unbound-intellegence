export function PageHeader({ title, intro }: { title: string; intro?: React.ReactNode }) {
  return (
    <header className="mb-8 space-y-2">
      <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
      {intro ? <p className="max-w-2xl text-muted">{intro}</p> : null}
    </header>
  );
}
