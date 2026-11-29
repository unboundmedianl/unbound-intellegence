import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "Experimenten" };

export default function Page() {
  return (
    <ComingSoon title="Experimenten" block="blok 6">
      <p>
        Het logboek van GEO-experimenten met hypothese, nulmeting en succescriteria, plus het
        wijzigingslogboek van de website.
      </p>
    </ComingSoon>
  );
}
