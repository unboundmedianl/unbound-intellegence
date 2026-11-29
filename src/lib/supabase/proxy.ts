import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseEnv } from "@/lib/env";
import { isPublicPath } from "@/lib/routes";

/**
 * Draait vóór elk paginaverzoek (aangeroepen vanuit src/proxy.ts).
 *
 * 1. Ververst de inlogsessie, zodat je niet ongemerkt wordt uitgelogd.
 * 2. Stuurt bezoekers zonder geldige sessie door naar /login.
 *
 * Dit is de eerste beveiligingslaag. De tweede laag zit in elke pagina
 * (requireUser) en de derde, belangrijkste laag in de database zelf (RLS).
 */
export async function updateSession(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const env = getSupabaseEnv();

  // Nog geen sleutels ingevuld: toon de loginpagina met uitleg.
  if (!env) {
    if (isPublicPath(pathname)) return NextResponse.next();
    return NextResponse.redirect(new URL("/login", request.url));
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(env.url, env.key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value),
        );
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
  });

  // getClaims() controleert de handtekening van het inlogbewijs (JWT).
  // Zet hier geen andere code tussen: dat kan willekeurige uitlogproblemen geven.
  const { data } = await supabase.auth.getClaims();
  const isLoggedIn = Boolean(data?.claims?.sub);

  if (!isLoggedIn && !isPublicPath(pathname)) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", `${pathname}${search}`);
    return copyCookies(response, NextResponse.redirect(loginUrl));
  }

  if (isLoggedIn && isPublicPath(pathname)) {
    return copyCookies(response, NextResponse.redirect(new URL("/", request.url)));
  }

  return response;
}

/** Neem ververste sessiecookies mee in een doorverwijzing. */
function copyCookies(from: NextResponse, to: NextResponse) {
  from.cookies.getAll().forEach((cookie) => to.cookies.set(cookie));
  return to;
}
