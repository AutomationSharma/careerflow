import { ApplicationSelect, Field, Notice, Panel, TextArea, inputGridClass, primaryButtonClass, secondaryButtonClass } from "../_components";
import { LocalDateTimeInput } from "@/components/local-date-time-input";
import { LocalizedDateTime } from "@/components/localized-date-time";
import { requireUser } from "@/lib/supabase/require-user";
import { deleteInterview, saveInterview } from "../workflow-actions";

export const instant = false;

const interviewStatuses = [
  ["scheduled", "Scheduled"],
  ["completed", "Completed"],
  ["cancelled", "Cancelled"],
];

type Interview = {
  id: string;
  application_id: string | null;
  title: string;
  scheduled_at: string | null;
  duration_minutes: number | null;
  location: string | null;
  meeting_url: string | null;
  interviewer_name: string | null;
  interviewer_email: string | null;
  status: string;
  notes: string | null;
  feedback: string | null;
  outcome: string | null;
};

function InterviewForm({
  applications,
  interview,
}: {
  applications: { id: string; job_title: string; company_name: string }[];
  interview?: Interview;
}) {
  return (
    <form action={saveInterview} className="space-y-4">
      {interview && <input type="hidden" name="id" value={interview.id} />}
      <div className={inputGridClass}>
        <Field label="Interview title" name="title" defaultValue={interview?.title} required />
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold">Status</span>
          <select name="status" defaultValue={interview?.status ?? "scheduled"} className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-sm">
            {interviewStatuses.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <LocalDateTimeInput label="Scheduled for" name="scheduledAt" value={interview?.scheduled_at} />
        <Field label="Duration in minutes" name="durationMinutes" type="number" defaultValue={interview?.duration_minutes} />
        <ApplicationSelect applications={applications} defaultValue={interview?.application_id} />
        <Field label="Location" name="location" defaultValue={interview?.location} />
        <Field label="Meeting URL" name="meetingUrl" type="url" defaultValue={interview?.meeting_url} />
        <Field label="Interviewer" name="interviewerName" defaultValue={interview?.interviewer_name} />
        <Field label="Interviewer email" name="interviewerEmail" type="email" defaultValue={interview?.interviewer_email} />
      </div>
      <TextArea label="Preparation notes" name="notes" defaultValue={interview?.notes} />
      <TextArea label="Feedback" name="feedback" defaultValue={interview?.feedback} />
      <Field label="Outcome" name="outcome" defaultValue={interview?.outcome} />
      <button className={primaryButtonClass}>{interview ? "Save changes" : "Add interview"}</button>
    </form>
  );
}

export default async function InterviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; saved?: string; deleted?: string }>;
}) {
  const [params, { supabase }] = await Promise.all([searchParams, requireUser()]);
  const [{ data: interviews, error }, { data: applications }] = await Promise.all([
    supabase
      .from("interviews")
      .select("id, application_id, title, scheduled_at, duration_minutes, location, meeting_url, interviewer_name, interviewer_email, status, notes, feedback, outcome")
      .order("scheduled_at", { ascending: true, nullsFirst: false }),
    supabase
      .from("job_applications")
      .select("id, job_title, company_name")
      .is("archived_at", null)
      .order("application_date", { ascending: false }),
  ]);
  if (error) {
    console.error("Failed to load interviews:", error.message);
    throw new Error("Could not load interviews.");
  }
  const applicationNames = new Map((applications ?? []).map((item) => [item.id, `${item.job_title} — ${item.company_name}`]));

  return (
    <div className="mx-auto max-w-[1200px] space-y-6 p-4 sm:p-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Interviews</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">Manage interview schedules, preparation, and outcomes.</p>
        <Notice error={params.error} success={params.saved ? "Interview saved." : params.deleted ? "Interview deleted." : undefined} />
      </header>
      <Panel title="Schedule an interview">
        <InterviewForm applications={applications ?? []} />
      </Panel>
      <div className="space-y-3">
        {interviews?.map((interview) => (
          <Panel
            key={interview.id}
            title={interview.title}
            description={<>{interview.status.toUpperCase()}{interview.scheduled_at ? <> · <LocalizedDateTime value={interview.scheduled_at} /></> : " · Not scheduled"}{interview.application_id ? ` · ${applicationNames.get(interview.application_id) ?? "Application"}` : ""}</>}
          >
            <div className="grid gap-2 text-sm text-[var(--muted)] sm:grid-cols-2">
              {interview.interviewer_name && <p>Interviewer: {interview.interviewer_name}</p>}
              {interview.interviewer_email && <p>{interview.interviewer_email}</p>}
              {interview.location && <p>Location: {interview.location}</p>}
              {interview.meeting_url && <a className="text-[var(--primary)] underline" href={interview.meeting_url} target="_blank" rel="noreferrer">Join meeting</a>}
            </div>
            {interview.notes && <p className="mt-3 whitespace-pre-wrap text-sm">Preparation: {interview.notes}</p>}
            {interview.feedback && <p className="mt-2 whitespace-pre-wrap text-sm text-[var(--muted)]">Feedback: {interview.feedback}</p>}
            {interview.outcome && <p className="mt-2 text-sm">Outcome: {interview.outcome}</p>}
            <details className="mt-4 border-t border-[var(--border)] pt-4">
              <summary className="cursor-pointer text-xs font-semibold">Edit interview</summary>
              <div className="mt-4">
                <InterviewForm applications={applications ?? []} interview={interview} />
              </div>
            </details>
            <form action={deleteInterview} className="mt-3">
              <input type="hidden" name="id" value={interview.id} />
              <button className={`${secondaryButtonClass} text-red-700`}>Delete interview</button>
            </form>
          </Panel>
        ))}
        {!interviews?.length && <p className="rounded-xl border border-dashed border-[var(--border)] p-6 text-sm text-[var(--muted)]">No interviews yet. Schedule your next one above.</p>}
      </div>
    </div>
  );
}
