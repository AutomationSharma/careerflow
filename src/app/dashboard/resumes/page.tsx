import { Field, Notice, Panel, TextArea, primaryButtonClass, secondaryButtonClass } from "../_components";
import { requireUser } from "@/lib/supabase/require-user";
import { deleteResume, updateResumeDetails } from "../workflow-actions";
import { ResumeUploader } from "./resume-uploader";
import { LocalizedDateTime } from "@/components/localized-date-time";

export const instant = false;

export default async function ResumesPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; deleted?: string; updated?: string }>;
}) {
  const [params, { supabase }] = await Promise.all([searchParams, requireUser()]);
  const { data: resumes, error } = await supabase
    .from("resumes")
    .select("id, name, description, file_path, file_name, file_size, mime_type, created_at")
    .is("deleted_at", null)
    .order("created_at", { ascending: false });
  if (error) {
    console.error("Failed to load resumes:", error.message);
    throw new Error("Could not load resumes.");
  }
  const withLinks = await Promise.all(
    (resumes ?? []).map(async (resume) => {
      const { data, error: linkError } = await supabase.storage
        .from("resumes")
        .createSignedUrl(resume.file_path, 60 * 60);
      if (linkError) {
        console.error(`Failed to create a resume download link for ${resume.id}:`, linkError.message);
        return { ...resume, signedUrl: null };
      }
      return { ...resume, signedUrl: data.signedUrl };
    }),
  );

  return (
    <div className="mx-auto max-w-[1100px] space-y-6 p-4 sm:p-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Resumes</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">Store private resume versions and download them when applying.</p>
        <Notice error={params.error} success={params.deleted ? "Resume deleted." : params.updated ? "Resume details updated." : undefined} />
      </header>
      <Panel title="Upload a resume">
        <ResumeUploader />
      </Panel>
      <Panel title="Your resumes" description="Download links are private and expire after one hour.">
        <div className="divide-y divide-[var(--border)]">
          {withLinks.map((resume) => (
            <div key={resume.id} className="flex flex-wrap items-center justify-between gap-4 py-4 first:pt-0 last:pb-0">
              <div className="min-w-0">
                <p className="font-semibold">{resume.name}</p>
                <p className="mt-1 break-all text-xs text-[var(--muted)]">
                  {resume.file_name} · {resume.file_size ? `${(resume.file_size / (1024 * 1024)).toFixed(2)} MB` : "Size unavailable"} · <LocalizedDateTime value={resume.created_at} dateOnly />
                </p>
                {resume.description && <p className="mt-2 text-sm text-[var(--muted)]">{resume.description}</p>}
                {!resume.signedUrl && <p role="alert" className="mt-2 text-xs text-red-700">Download link could not be generated.</p>}
              </div>
              <div className="flex gap-2">
                {resume.signedUrl && (
                  <a href={resume.signedUrl} target="_blank" rel="noreferrer" className={secondaryButtonClass}>
                    Download
                  </a>
                )}
                <form action={deleteResume}>
                  <input type="hidden" name="id" value={resume.id} />
                  <button className={`${secondaryButtonClass} text-red-700`}>Delete</button>
                </form>
              </div>
              <details className="mt-3 w-full border-t border-[var(--border)] pt-3">
                <summary className="cursor-pointer text-xs font-semibold">Edit resume details</summary>
                <form action={updateResumeDetails} className="mt-3 space-y-3">
                  <input type="hidden" name="id" value={resume.id} />
                  <Field label="Resume name" name="name" defaultValue={resume.name} required />
                  <TextArea label="Description" name="description" defaultValue={resume.description} rows={2} />
                  <button className={primaryButtonClass}>Save details</button>
                </form>
              </details>
            </div>
          ))}
          {!withLinks.length && <p className="py-2 text-sm text-[var(--muted)]">No resumes uploaded yet.</p>}
        </div>
      </Panel>
    </div>
  );
}
