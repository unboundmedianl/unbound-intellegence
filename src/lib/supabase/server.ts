import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getSupabaseEnv } from "@/lib/env";

/**
 * Maakt een Supabase-verbinding voor gebruik op de server
 * (Server Components, Server Actions en Route Handlers).
 *
 * De verbinding gebruikt de inlogcookie van de bezoeker. Daardoor praat de
 * database met "jou" en gelden jouw beveiligingsregels (RLS): je krijgt
 * alleen rijen te zien die van jou zijn.
 */
export async function createClient() {
  // Eerst de cookies lezen: daardoor weet Next.js dat deze pagina per verzoek
  // (per ingelogde gebruiker) wordt opgebouwd en nooit vooraf als statische pagina.
  const cookieStore = await cookies();

  const env = getSupabaseEnv();
  if (!env) {
    throw new Error(
      "Supabase is nog niet ingesteld. Vul .env.local in (zie README.md, stap 3).",
    );
  }

  return createServerClient(env.url, env.key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // In een Server Component mogen cookies niet worden aangepast.
          // Dat is geen probleem: proxy.ts ververst de sessie al bij elk verzoek.
        }
      },
    },
  });
}
