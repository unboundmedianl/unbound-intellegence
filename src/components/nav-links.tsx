"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** De zes onderdelen uit het MVP-voorstel, plus Projecten. */
export const NAV_ITEMS = [
  { href: "/", label: "Overzicht" },
  { href: "/metingen", label: "Metingen" },
  { href: "/prompts", label: "Prompts" },
  { href: "/concurrenten", label: "Concurrenten en bronnen" },
  { href: "/experimenten", label: "Experimenten" },
  { href: "/instellingen", label: "Instellingen en export" },
] as const;

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

export function NavLinks() {
  const pathname = usePathname();

  return (
    <ul className="space-y-1">
      {NAV_ITEMS.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                active
                  ? "bg-ink-3 font-medium text-lime"
                  : "text-paper-2 hover:bg-ink-2 hover:text-paper"
              }`}
            >
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 rounded-full ${active ? "bg-lime" : "bg-line-dark"}`}
              />
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
