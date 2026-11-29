import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { ProjectStatus } from "@/lib/validation/project";

/**
 * Data Access Layer: alle databasevragen over projecten staan op één plek.
 *
 * Merk op dat we nergens "where owner_id = ..." schrijven. Dat hoeft niet:
 * de database (RLS) geeft uit zichzelf alleen jouw eigen projecten terug.
 */
export type Project = {
  id: string;
  name: string;
  primary_domain: string;
  description: string | null;
  status: ProjectStatus;
  created_at: string;
  updated_at: string;
};

const COLUMNS = "id, name, primary_domain, description, status, created_at, updated_at";

export async function listProjects(): Promise<Project[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("projects")
    .select(COLUMNS)
    .order("created_at", { ascending: true });

  if (error) throw new Error(`Projecten ophalen mislukt: ${error.message}`);
  return data as Project[];
}

export async function getProject(id: string): Promise<Project | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("projects")
    .select(COLUMNS)
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(`Project ophalen mislukt: ${error.message}`);
  return data as Project | null;
}
