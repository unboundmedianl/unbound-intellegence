import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "Metingen" };

export default function Page() {
  return (
    <ComingSoon title="Metingen" block="blok 3">
      <p>
        Hier leg je straks een meting vast: prompt en platform kiezen, het volledige AI-antwoord
        plakken en per merk aangeven of het genoemd of aanbevolen werd.
      </p>
    </ComingSoon>
  );
}
