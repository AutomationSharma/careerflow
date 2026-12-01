import { Field, Notice, Panel, TextArea, inputGridClass, primaryButtonClass, secondaryButtonClass } from "../_components";
import { requireUser } from "@/lib/supabase/require-user";
import { deleteCompany, saveCompany } from "../workflow-actions";

export const instant = false;

export default async function CompaniesPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; saved?: string; deleted?: string }>;
}) {
  const [{ supabase }, params] = await Promise.all([requireUser(), searchParams]);
  const [{ data: companies, error }, { data: applications }] = await Promise.all([
    supabase.from("companies").select("*").order("name"),
    supabase.from("job_applications").select("company_id"),
  ]);
  if (error) {
    console.error("Failed to load companies:", error.message);
    throw new Error("Could not load companies.");
  }

  const applicationCounts = new Map<string, number>();
  for (const application of applications ?? []) {
    if (application.company_id) {
      applicationCounts.set(
        application.company_id,
        (applicationCounts.get(application.company_id) ?? 0) + 1,
      );
    }
  }
  const success = params.saved
    ? "Company saved."
    : params.deleted
      ? "Company deleted."
      : undefined;

  return (
    <div className="mx-auto max-w-[1200px] space-y-6 p-4 sm:p-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Companies</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Keep company research and recruiter details alongside your applications.
        </p>
        <Notice error={params.error} success={success} />
      </header>

      <Panel title="Add a company" description="Company details are private to your account.">
        <form action={saveCompany} className="space-y-4">
          <div className={inputGridClass}>
            <Field label="Company name" name="name" required />
            <Field label="Website" name="website" type="url" placeholder="https://" />
            <Field label="Industry" name="industry" />
            <Field label="Location" name="location" />
            <Field label="Recruiter name" name="recruiterName" />
            <Field label="Recruiter email" name="recruiterEmail" type="email" />
          </div>
          <TextArea label="Description" name="description" />
          <TextArea label="Research notes" name="notes" />
          <button className={primaryButtonClass}>Save company</button>
        </form>
      </Panel>

      <div className="grid gap-4 lg:grid-cols-2">
        {companies?.map((company) => (
          <Panel
            key={company.id}
            title={company.name}
            description={`${applicationCounts.get(company.id) ?? 0} linked application${applicationCounts.get(company.id) === 1 ? "" : "s"}${company.location ? ` · ${company.location}` : ""}`}
          >
            <div className="space-y-2 text-sm text-[var(--muted)]">
              {company.industry && <p>{company.industry}</p>}
              {company.website && (
                <a className="text-[var(--primary)] underline" href={company.website} target="_blank" rel="noreferrer">
                  {company.website}
                </a>
              )}
              {company.recruiter_name && <p>Recruiter: {company.recruiter_name}</p>}
              {company.recruiter_email && <p>{company.recruiter_email}</p>}
            </div>
            <details className="mt-4 border-t border-[var(--border)] pt-4">
              <summary className="cursor-pointer text-sm font-semibold">Edit details</summary>
              <form action={saveCompany} className="mt-4 space-y-4">
                <input type="hidden" name="id" value={company.id} />
                <div className={inputGridClass}>
                  <Field label="Company name" name="name" defaultValue={company.name} required />
                  <Field label="Website" name="website" type="url" defaultValue={company.website} />
                  <Field label="Industry" name="industry" defaultValue={company.industry} />
                  <Field label="Location" name="location" defaultValue={company.location} />
                  <Field label="Recruiter name" name="recruiterName" defaultValue={company.recruiter_name} />
                  <Field label="Recruiter email" name="recruiterEmail" type="email" defaultValue={company.recruiter_email} />
                </div>
                <TextArea label="Description" name="description" defaultValue={company.description} />
                <TextArea label="Research notes" name="notes" defaultValue={company.notes} />
                <div className="flex flex-wrap gap-2">
                  <button className={primaryButtonClass}>Save changes</button>
                </div>
              </form>
              <form action={deleteCompany} className="mt-2">
                <input type="hidden" name="id" value={company.id} />
                <button className={`${secondaryButtonClass} text-red-700`}>Delete company</button>
              </form>
            </details>
          </Panel>
        ))}
        {!companies?.length && (
          <p className="rounded-xl border border-dashed border-[var(--border)] p-6 text-sm text-[var(--muted)]">
            No companies yet. Add one above to keep your research organized.
          </p>
        )}
      </div>
    </div>
  );
}
