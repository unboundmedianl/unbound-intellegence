/**
 * Welke adressen zijn zonder inloggen bereikbaar?
 *
 * Alles wat hier NIET in staat, is afgeschermd: wie niet is ingelogd,
 * wordt doorgestuurd naar /login. "Standaard dicht" is veiliger dan
 * "standaard open", want een nieuwe pagina vergeten af te schermen kan dan niet.
 */
const PUBLIC_PATHS = ["/login"];

export function isPublicPath(pathname: string): boolean {
  return PUBLIC_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
}

/**
 * Na het inloggen sturen we je terug naar de pagina die je wilde openen.
 * Alleen interne paden zijn toegestaan, zodat niemand een link kan maken
 * die je na het inloggen naar een andere website stuurt ("open redirect").
 */
export function safeRedirectPath(value: unknown): string {
  if (typeof value !== "string") return "/";
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) {
    return "/";
  }
  if (isPublicPath(value)) return "/";
  return value;
}
