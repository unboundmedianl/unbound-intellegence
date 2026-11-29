import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "Prompts" };

export default function Page() {
  return (
    <ComingSoon title="Prompts" block="blok 3">
      <p>Je vaste set testvragen, met categorie, dienst, regio en versie.</p>
    </ComingSoon>
  );
}
