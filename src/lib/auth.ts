import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getSupabaseEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

export type CurrentUser = { id: string; email: string | null };

/**
 * Geeft de ingelogde gebruiker terug, of stuurt door naar /login.
 *
 * Roep dit aan bovenaan elke afgeschermde pagina en elke Server Action.
 * Vertrouw nooit alleen op proxy.ts: een Server Action is ook een
 * los aan te roepen API-adres.
 */
export async function requireUser(): Promise<CurrentUser> {
  await connection(); // altijd per verzoek, nooit vooraf opbouwen
  if (!getSupabaseEnv()) redirect("/login");

  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  const claims = data?.claims;

  if (error || !claims?.sub) redirect("/login");

  return {
    id: claims.sub,
    email: typeof claims.email === "string" ? claims.email : null,
  };
}
