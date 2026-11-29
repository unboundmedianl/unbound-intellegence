"use client";

import { useActionState } from "react";
import { createProject, type ProjectFormState } from "./actions";

function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      {children}
      {hint && !error ? (
        <p id={`${id}-hint`} className="text-xs text-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className="text-sm text-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}

const inputClass =
  "block w-full rounded-lg border border-line bg-paper px-3 py-2.5 text-base aria-[invalid=true]:border-error";

export function ProjectForm() {
  const [state, formAction, pending] = useActionState<ProjectFormState, FormData>(
    createProject,
    {},
  );
  const e = state.errors ?? {};
  const describedBy = (id: string, hasHint = false) =>
    e[id as keyof typeof e] ? `${id}-error` : hasHint ? `${id}-hint` : undefined;

  return (
    <form action={formAction} className="space-y-5" noValidate>
      <Field id="name" label="Naam" error={e.name}>
        <input
          id="name"
          name="name"
          required
          maxLength={120}
          defaultValue={state.values?.name}
          aria-invalid={Boolean(e.name)}
          aria-describedby={describedBy("name")}
          className={inputClass}
        />
      </Field>

      <Field
        id="primaryDomain"
        label="Primair domein"
        hint="Bijvoorbeeld unboundmedia.nl. https:// en www mag je weglaten."
        error={e.primaryDomain}
      >
        <input
          id="primaryDomain"
          name="primaryDomain"
          required
          inputMode="url"
          autoCapitalize="none"
          spellCheck={false}
          defaultValue={state.values?.primaryDomain}
          aria-invalid={Boolean(e.primaryDomain)}
          aria-describedby={describedBy("primaryDomain", true)}
          className={inputClass}
        />
      </Field>

      <Field id="description" label="Omschrijving (optioneel)" error={e.description}>
        <textarea
          id="description"
          name="description"
          rows={3}
          maxLength={2000}
          defaultValue={state.values?.description}
          aria-invalid={Boolean(e.description)}
          aria-describedby={describedBy("description")}
          className={inputClass}
        />
      </Field>

      {state.message ? (
        <p role="alert" className="rounded-lg bg-error/10 px-3 py-2 text-sm text-error">
          {state.message}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-ink px-4 py-2.5 font-medium text-paper hover:bg-ink-3 disabled:opacity-60"
      >
        {pending ? "Bezig met opslaan…" : "Project aanmaken"}
      </button>
    </form>
  );
}
