import Link from "next/link";
import { ApplicationSelect, Field, Notice, Panel, TextArea, inputGridClass, primaryButtonClass, secondaryButtonClass } from "../_components";
import { LocalDateTimeInput } from "@/components/local-date-time-input";
import { LocalizedDateTime } from "@/components/localized-date-time";
import { requireUser } from "@/lib/supabase/require-user";
import {
  deleteCalendarEvent,
  saveCalendarEvent,
  setCalendarEventCompleted,
} from "../workflow-actions";

export const instant = false;

const eventTypes = [
  ["interview", "Interview"],
  ["follow_up", "Follow-up"],
  ["deadline", "Deadline"],
  ["task", "Task"],
  ["other", "Other"],
];

type CalendarEvent = {
  id: string;
  application_id: string | null;
  title: string;
  event_type: string;
  starts_at: string;
  ends_at: string | null;
  all_day: boolean;
  description: string | null;
  completed: boolean;
};

function monthHref(date: Date) {
  return `/dashboard/calendar?month=${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

function EventForm({
  applications,
  event,
}: {
  applications: { id: string; job_title: string; company_name: string }[];
  event?: CalendarEvent;
}) {
  return (
    <form action={saveCalendarEvent} className="space-y-4">
      {event && <input type="hidden" name="id" value={event.id} />}
      <div className={inputGridClass}>
        <Field label="Event title" name="title" defaultValue={event?.title} required />
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold">Event type</span>
          <select
            name="eventType"
            defaultValue={event?.event_type ?? "other"}
            className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-sm"
          >
            {eventTypes.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <LocalDateTimeInput label="Starts" name="startsAt" value={event?.starts_at} required />
        <LocalDateTimeInput label="Ends (optional)" name="endsAt" value={event?.ends_at} />
        <ApplicationSelect applications={applications} defaultValue={event?.application_id} />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="allDay" defaultChecked={event?.all_day ?? false} />
        All-day event
      </label>
      <TextArea label="Description" name="description" defaultValue={event?.description} />
      <button className={primaryButtonClass}>{event ? "Save changes" : "Add event"}</button>
    </form>
  );
}

export default async function CalendarPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string; error?: string; saved?: string; updated?: string; deleted?: string }>;
}) {
  const [params, { supabase }] = await Promise.all([searchParams, requireUser()]);
  const requested = /^(\d{4})-(\d{2})$/.exec(params.month ?? "");
  const requestedMonth = requested ? Number(requested[2]) - 1 : -1;
  const date =
    requested && requestedMonth >= 0 && requestedMonth < 12
      ? new Date(Date.UTC(Number(requested[1]), requestedMonth, 1))
      : new Date();
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth();
  const firstDay = new Date(Date.UTC(year, month, 1));
  const nextMonth = new Date(Date.UTC(year, month + 1, 1));
  const start = firstDay.toISOString();
  const end = nextMonth.toISOString();
  const [{ data: events, error }, { data: applications }] = await Promise.all([
    supabase
      .from("calendar_events")
      .select("id, application_id, title, event_type, starts_at, ends_at, all_day, description, completed")
      .gte("starts_at", start)
      .lt("starts_at", end)
      .order("starts_at"),
    supabase
      .from("job_applications")
      .select("id, job_title, company_name")
      .is("archived_at", null)
      .order("application_date", { ascending: false }),
  ]);
  if (error) {
    console.error("Failed to load calendar events:", error.message);
    throw new Error("Could not load calendar events.");
  }

  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const leadingDays = firstDay.getUTCDay();
  const monthLabel = firstDay.toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
  const eventsByDay = new Map<number, NonNullable<typeof events>>();
  for (const event of events ?? []) {
    const day = new Date(event.starts_at).getUTCDate();
    eventsByDay.set(day, [...(eventsByDay.get(day) ?? []), event]);
  }
  const success = params.saved
    ? "Calendar event saved."
    : params.updated
      ? "Calendar event updated."
      : params.deleted
        ? "Calendar event deleted."
        : undefined;

  return (
    <div className="mx-auto max-w-[1400px] space-y-6 p-4 sm:p-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Calendar</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">Schedule interviews, follow-ups, and important deadlines.</p>
        </div>
        <details className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3">
          <summary className="cursor-pointer text-sm font-semibold">Add calendar event</summary>
          <div className="mt-4 w-[min(80vw,700px)]">
            <EventForm applications={applications ?? []} />
          </div>
        </details>
      </header>
      <Notice error={params.error} success={success} />

      <Panel title={monthLabel}>
        <div className="mb-4 flex items-center justify-between">
          <Link className={secondaryButtonClass} href={monthHref(new Date(Date.UTC(year, month - 1, 1)))}>
            Previous month
          </Link>
          <Link className="text-sm font-semibold text-[var(--primary)]" href="/dashboard/calendar">Current month</Link>
          <Link className={secondaryButtonClass} href={monthHref(new Date(Date.UTC(year, month + 1, 1)))}>
            Next month
          </Link>
        </div>
        <div className="grid grid-cols-7 border-l border-t border-[var(--border)]">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
            <div key={day} className="border-b border-r border-[var(--border)] bg-[var(--background)] p-2 text-center text-xs font-semibold">
              {day}
            </div>
          ))}
          {Array.from({ length: leadingDays }, (_, index) => (
            <div key={`blank-${index}`} className="min-h-24 border-b border-r border-[var(--border)] bg-[var(--background)]/40" />
          ))}
          {Array.from({ length: daysInMonth }, (_, index) => {
            const day = index + 1;
            const dayEvents = eventsByDay.get(day) ?? [];
            return (
              <div key={day} className="min-h-24 border-b border-r border-[var(--border)] p-1.5 sm:min-h-28 sm:p-2">
                <span className="text-xs font-semibold">{day}</span>
                <div className="mt-1 space-y-1">
                  {dayEvents.slice(0, 3).map((event) => (
                    <a
                      key={event.id}
                      href={`#event-${event.id}`}
                      className={`block truncate rounded px-1.5 py-1 text-[10px] sm:text-xs ${event.completed ? "bg-emerald-100 text-emerald-800 line-through" : "bg-indigo-100 text-indigo-900"}`}
                    >
                      {event.title}
                    </a>
                  ))}
                  {dayEvents.length > 3 && <span className="text-[10px] text-[var(--muted)]">+{dayEvents.length - 3} more</span>}
                </div>
              </div>
            );
          })}
        </div>
      </Panel>

      <Panel title="Events this month" description={`${events?.length ?? 0} event${events?.length === 1 ? "" : "s"} scheduled.`}>
        <div className="space-y-3">
          {events?.map((event) => (
            <article id={`event-${event.id}`} key={event.id} className="rounded-lg border border-[var(--border)] p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className={`font-semibold ${event.completed ? "line-through" : ""}`}>{event.title}</p>
                  <p className="mt-1 text-sm text-[var(--muted)]">
                    <LocalizedDateTime value={event.starts_at} /> · {event.event_type.replace("_", " ")}
                    {event.all_day ? " · all day" : ""}
                  </p>
                  {event.description && <p className="mt-2 whitespace-pre-wrap text-sm">{event.description}</p>}
                </div>
                <div className="flex flex-wrap gap-2">
                  <form action={setCalendarEventCompleted}>
                    <input type="hidden" name="id" value={event.id} />
                    <input type="hidden" name="completed" value={String(!event.completed)} />
                    <button className={secondaryButtonClass}>{event.completed ? "Reopen" : "Complete"}</button>
                  </form>
                  <form action={deleteCalendarEvent}>
                    <input type="hidden" name="id" value={event.id} />
                    <button className={`${secondaryButtonClass} text-red-700`}>Delete</button>
                  </form>
                </div>
              </div>
              <details className="mt-3 border-t border-[var(--border)] pt-3">
                <summary className="cursor-pointer text-xs font-semibold">Edit event</summary>
                <div className="mt-4">
                  <EventForm applications={applications ?? []} event={event} />
                </div>
              </details>
            </article>
          ))}
          {!events?.length && <p className="text-sm text-[var(--muted)]">No events scheduled for this month.</p>}
        </div>
      </Panel>
    </div>
  );
}
