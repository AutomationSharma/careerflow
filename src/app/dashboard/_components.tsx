import type { ReactNode } from "react";

export type ApplicationOption = {
  id: string;
  job_title: string;
  company_name: string;
};

const errorMessages: Record<string, string> = {
  invalid: "Some information is missing or invalid. Review the form and try again.",
  "invalid-time": "Enter a valid local date and time.",
  "invalid-range": "The end time must be after the start time.",
  "invalid-duration": "Interview duration must be between 1 minute and 24 hours.",
  save: "We could not save your changes. Please try again.",
  update: "We could not update this item. Please try again.",
  delete: "We could not delete this item. Please try again.",
  "not-found": "This item was not found or is no longer available.",
  "file-delete": "The resume file could not be removed from storage.",
  "metadata-delete": "The file was removed, but the resume record could not be updated.",
};

export function Notice({
  error,
  success,
}: {
  error?: string;
  success?: string;
}) {
  const message = error ? errorMessages[error] ?? "The request could not be completed." : success;
  if (!message) return null;
  return (
    <p
      role={error ? "alert" : "status"}
      className={`mt-4 flex items-center rounded-xl border px-4 py-3 text-sm ${
        error
          ? "border-red-200 bg-red-50 text-red-800 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300"
          : "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-300"
      }`}
    >
      {message}
    </p>
  );
}

export function ApplicationSelect({
  applications,
  defaultValue,
}: {
  applications: ApplicationOption[];
  defaultValue?: string | null;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold">Related application</span>
      <select
        name="applicationId"
        defaultValue={defaultValue ?? ""}
        className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-sm"
      >
        <option value="">None</option>
        {applications.map((application) => (
          <option key={application.id} value={application.id}>
            {application.job_title} — {application.company_name}
          </option>
        ))}
      </select>
    </label>
  );
}

export function Field({
  label,
  name,
  defaultValue,
  type = "text",
  required = false,
  placeholder,
}: {
  label: string;
  name: string;
  defaultValue?: string | number | null;
  type?: string;
  required?: boolean;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold">{label}</span>
      <input
        name={name}
        type={type}
        defaultValue={defaultValue ?? ""}
        required={required}
        placeholder={placeholder}
        className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-sm"
      />
    </label>
  );
}

export function TextArea({
  label,
  name,
  defaultValue,
  rows = 3,
}: {
  label: string;
  name: string;
  defaultValue?: string | null;
  rows?: number;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold">{label}</span>
      <textarea
        name={name}
        defaultValue={defaultValue ?? ""}
        rows={rows}
        className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-sm"
      />
    </label>
  );
}

export function Panel({
  title,
  description,
  children,
}: {
  title: string;
  description?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)]">
      <div className="mb-4">
        <h2 className="font-semibold">{title}</h2>
        {description && <p className="mt-1 text-sm text-[var(--muted)]">{description}</p>}
      </div>
      {children}
    </section>
  );
}

export const inputGridClass =
  "grid gap-4 sm:grid-cols-2";
export const primaryButtonClass =
  "inline-flex h-10 items-center justify-center rounded-[var(--radius-md)] bg-[var(--primary)] px-4 text-sm font-semibold text-white shadow-[0_8px_18px_rgba(91,97,230,.18)] hover:bg-[var(--primary-strong)] disabled:cursor-not-allowed disabled:opacity-60";
export const secondaryButtonClass =
  "inline-flex h-9 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-semibold hover:border-[color-mix(in_srgb,var(--primary)_35%,var(--border))] hover:bg-[var(--surface-muted)]";
