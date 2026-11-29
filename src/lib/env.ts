/**
 * Leest de Supabase-instellingen uit de omgevingsvariabelen (.env.local).
 *
 * Geeft `null` terug als ze nog niet zijn ingevuld, zodat de app een
 * duidelijke melding kan tonen in plaats van te crashen.
 */
export type SupabaseEnv = { url: string; key: string };

export function getSupabaseEnv(): SupabaseEnv | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) return null;
  return { url, key };
}
