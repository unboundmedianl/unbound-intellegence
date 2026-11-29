"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { parseProjectForm, type FieldErrors } from "@/lib/validation/project";

export type ProjectFormState = {
  errors?: FieldErrors;
  message?: string;
  values?: Record<string, string>;
};

/**
 * Server Action "project aanmaken".
 * Stappen: 1) ben je ingelogd? 2) klopt de invoer? 3) opslaan 4) doorsturen.
 */
export async function createProject(
  _prev: ProjectFormState,
  formData: FormData,
): Promise<ProjectFormState> {
  await requireUser();

  const values = {
    name: String(formData.get("name") ?? ""),
    primaryDomain: String(formData.get("primaryDomain") ?? ""),
    description: String(formData.get("description") ?? ""),
  };

  const parsed = parseProjectForm(formData);
  if (!parsed.ok) return { errors: parsed.errors, values };

  const supabase = await createClient();
  // owner_id vullen we niet in: de database doet dat zelf met auth.uid().
  const { data, error } = await supabase
    .from("projects")
    .insert({
      name: parsed.data.name,
      primary_domain: parsed.data.primaryDomain,
      description: parsed.data.description,
      status: parsed.data.status,
    })
    .select("id")
    .single();

  if (error || !data) {
    console.error("createProject", error?.code, error?.message);
    return { message: "Opslaan is niet gelukt. Probeer het opnieuw.", values };
  }

  revalidatePath("/", "layout");
  redirect(`/projecten/${data.id}`);
}
