import Link from "next/link";

export default function NotFound() {
  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-semibold">Niet gevonden</h1>
      <p className="text-muted">Deze pagina bestaat niet, of je hebt er geen toegang toe.</p>
      <Link href="/" className="text-signal-blue underline-offset-4 hover:underline">
        Naar het overzicht
      </Link>
    </div>
  );
}
