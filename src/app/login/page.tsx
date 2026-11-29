import type { Metadata } from "next";
import { Logo } from "@/components/logo";
import { getSupabaseEnv } from "@/lib/env";
import { safeRedirectPath } from "@/lib/routes";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Inloggen" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const { next } = await searchParams;
  const configured = getSupabaseEnv() !== null;

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="on-dark hidden flex-col justify-between bg-ink p-10 text-paper lg:flex">
        <Logo />
        <div className="max-w-md space-y-4">
          <p className="text-3xl font-semibold leading-tight">
            Meet wat AI-zoekmachines over je merk zeggen.
          </p>
          <p className="text-muted-2">
            Vermeldingen, aanbevelingen en bronnen, eerlijk vastgelegd en reproduceerbaar.
          </p>
        </div>
        <p className="text-sm text-muted-2">Unboundmedia · intern platform</p>
      </div>

      <main className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm space-y-8">
          <div className="lg:hidden">
            <Logo tone="dark" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-semibold">Inloggen</h1>
            <p className="text-sm text-muted">
              Alleen voor uitgenodigde accounts. Registreren kan niet.
            </p>
          </div>

          {configured ? (
            <LoginForm next={safeRedirectPath(Array.isArray(next) ? next[0] : next)} />
          ) : (
            <div role="status" className="space-y-2 rounded-lg border border-line bg-blue-tint p-4 text-sm">
              <p className="font-medium">Supabase is nog niet gekoppeld.</p>
              <p>
                Kopieer <code>.env.example</code> naar <code>.env.local</code>, vul de twee
                waarden in en start de app opnieuw. De stappen staan in README.md, stap 3.
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
