import type { ProjectStatus } from "@/lib/validation/project";

const STYLES: Record<ProjectStatus, string> = {
  actief: "bg-success/10 text-success",
  gepauzeerd: "bg-paper-2 text-muted",
  gearchiveerd: "bg-paper-2 text-muted",
};

export function StatusBadge({ status }: { status: ProjectStatus }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${STYLES[status]}`}>
      {status}
    </span>
  );
}
