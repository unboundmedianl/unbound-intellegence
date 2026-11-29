import { z } from "zod";

/**
 * Validatie van het formulier "Nieuw project".
 *
 * Alles wat van buiten komt (formulieren, API's, AI-antwoorden) is onbetrouwbaar.
 * Daarom controleren we het hier op de server, vóórdat het de database in gaat.
 * De database controleert daarna nog een keer (zie de migratie): dubbel slot.
 */

export const PROJECT_STATUSES = ["actief", "gepauzeerd", "gearchiveerd"] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

const HOSTNAME =
  /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/;

/**
 * Maakt van wat iemand intypt een nette hostnaam.
 * "https://www.Unboundmedia.nl/contact" wordt "unboundmedia.nl".
 */
export function normalizeDomain(input: string): string {
  let value = input.trim().toLowerCase();
  value = value.replace(/^[a-z][a-z0-9+.-]*:\/\//, ""); // protocol eraf
  value = value.split(/[/?#]/)[0] ?? ""; // pad, query en anker eraf
  value = value.replace(/:\d+$/, ""); // poortnummer eraf
  value = value.replace(/^www\./, "");
  value = value.replace(/\.$/, "");
  return value;
}

export const projectSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Geef het project een naam.")
    .max(120, "De naam mag maximaal 120 tekens zijn."),
  primaryDomain: z
    .string()
    .transform(normalizeDomain)
    .pipe(
      z
        .string()
        .min(1, "Vul het domein in, bijvoorbeeld unboundmedia.nl.")
        .max(253, "Dit domein is te lang.")
        .regex(HOSTNAME, "Dit lijkt geen geldig domein. Voorbeeld: unboundmedia.nl."),
    ),
  description: z
    .string()
    .trim()
    .max(2000, "De omschrijving mag maximaal 2000 tekens zijn.")
    .transform((value) => (value === "" ? null : value)),
  status: z.enum(PROJECT_STATUSES).default("actief"),
});

export type ProjectInput = z.infer<typeof projectSchema>;

export type FieldErrors = Partial<Record<keyof ProjectInput, string>>;

/** Leest een formulier uit en geeft óf nette gegevens óf foutmeldingen per veld. */
export function parseProjectForm(
  formData: FormData,
): { ok: true; data: ProjectInput } | { ok: false; errors: FieldErrors } {
  const result = projectSchema.safeParse({
    name: formData.get("name") ?? "",
    primaryDomain: formData.get("primaryDomain") ?? "",
    description: formData.get("description") ?? "",
    status: formData.get("status") || undefined,
  });

  if (result.success) return { ok: true, data: result.data };

  const errors: FieldErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as keyof ProjectInput | undefined;
    if (field && !errors[field]) errors[field] = issue.message;
  }
  return { ok: false, errors };
}
