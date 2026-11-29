import type { NextConfig } from "next";

// Uitleg: zie docs/DECISIONS.md (besluit 4). Cache Components staat bewust uit:
// deze app is volledig achter een login, dus elke pagina is persoonlijk en
// wordt per verzoek opgebouwd. Dat is eenvoudiger om te leren en te debuggen.
const nextConfig: NextConfig = {
  poweredByHeader: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
