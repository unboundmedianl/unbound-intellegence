import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "Concurrenten en bronnen" };

export default function Page() {
  return (
    <ComingSoon title="Concurrenten en bronnen" block="blok 2 en 5">
      <p>
        Merken en varianten beheren (Unboundmedia, Hype Agency, Rawrr Media, DLogic), en later
        een vergelijking per merk en de meest geciteerde bronnen.
      </p>
    </ComingSoon>
  );
}
