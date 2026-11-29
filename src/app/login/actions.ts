"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { getSupabaseEnv } from "@/lib/env";
import { safeRedirectPath } from "@/lib/routes";
import { createClient } from "@/lib/supabase/server";

export type LoginState = { error?: string; email?: string };

const loginSchema = z.object({
  email: z.email("Vul een geldig e-mailadres in."),
  password: z.string().min(1, "Vul je wachtwoord in."),
});

/**
 * Server Action: draait op de server wanneer je het loginformulier verstuurt.
 * Je wachtwoord gaat rechtstreeks naar Supabase en wordt nergens opgeslagen.
 */
export async function signIn(_prev: LoginState, formData: FormData): Promise<LoginState> {
  if (!getSupabaseEnv()) {
    return { error: "Supabase is nog niet ingesteld. Zie README.md, stap 3." };
  }

  const email = String(formData.get("email") ?? "").trim();
  const parsed = loginSchema.safeParse({ email, password: formData.get("password") ?? "" });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message, email };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error) {
    // Bewust één algemene melding: zo verraden we niet welke e-mailadressen bestaan.
    return { error: "Inloggen is niet gelukt. Controleer je e-mailadres en wachtwoord.", email };
  }

  redirect(safeRedirectPath(formData.get("next")));
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
