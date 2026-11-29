import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Unbound Intelligence",
    template: "%s · Unbound Intelligence",
  },
  description: "Onderzoeks- en monitoringplatform voor AI-vindbaarheid van Unboundmedia.",
  // Interne tool: zoekmachines en AI-crawlers hoeven deze app niet te indexeren.
  robots: { index: false, follow: false },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="nl">
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
