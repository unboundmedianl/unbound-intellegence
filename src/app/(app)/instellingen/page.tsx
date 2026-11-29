import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "Instellingen en export" };

export default function Page() {
  return (
    <ComingSoon title="Instellingen en export" block="blok 2 en 4">
      <p>
        Doelgroepen, regio&apos;s, diensten en platforms beheren, en al je gegevens exporteren als
        CSV of JSON.
      </p>
    </ComingSoon>
  );
}
