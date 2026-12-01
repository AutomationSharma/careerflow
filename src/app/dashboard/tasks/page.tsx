import Link from "next/link";
import { ApplicationSelect, Field, Notice, Panel, TextArea, inputGridClass, primaryButtonClass, secondaryButtonClass } from "../_components";
import { LocalDateTimeInput } from "@/components/local-date-time-input";
import { LocalizedDateTime } from "@/components/localized-date-time";
import { requireUser } from "@/lib/supabase/require-user";
import { deleteTask, saveTask, setTaskCompleted } from "../workflow-actions";

export const instant = false;

const priorityOptions = [
  ["low", "Low"],
  ["medium", "Medium"],
  ["high", "High"],
  ["urgent", "Urgent"],
];

type Task = {
  id: string;
  application_id: string | null;
  title: string;
  description: string | null;
  priority: string;
  due_at: string | null;
  completed: boolean;
  created_at: string;
};

function TaskForm({
  applications,
  task,
}: {
  applications: { id: string; job_title: string; company_name: string }[];
  task?: Task;
}) {
  return (
    <form action={saveTask} className="space-y-4">
      {task && <input type="hidden" name="id" value={task.id} />}
      <div className={inputGridClass}>
        <Field label="Task" name="title" defaultValue={task?.title} required />
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold">Priority</span>
          <select name="priority" defaultValue={task?.priority ?? "medium"} className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-sm">
            {priorityOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <LocalDateTimeInput label="Due date (optional)" name="dueAt" value={task?.due_at} />
        <ApplicationSelect applications={applications} defaultValue={task?.application_id} />
      </div>
      <TextArea label="Description" name="description" defaultValue={task?.description} />
      <button className={primaryButtonClass}>{task ? "Save changes" : "Add task"}</button>
    </form>
  );
}

export default async function TasksPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string; error?: string; saved?: string; updated?: string; deleted?: string }>;
}) {
  const [params, { supabase }] = await Promise.all([searchParams, requireUser()]);
  const view = ["open", "completed", "all"].includes(params.view ?? "") ? params.view! : "open";
  let taskQuery = supabase
    .from("tasks")
    .select("id, application_id, title, description, priority, due_at, completed, created_at")
    .order("due_at", { ascending: true, nullsFirst: false });
  if (view === "open") taskQuery = taskQuery.eq("completed", false);
  if (view === "completed") taskQuery = taskQuery.eq("completed", true);
  const [{ data: tasks, error }, { data: applications }] = await Promise.all([
    taskQuery,
    supabase.from("job_applications").select("id, job_title, company_name").is("archived_at", null),
  ]);
  if (error) {
    console.error("Failed to load tasks:", error.message);
    throw new Error("Could not load tasks.");
  }
  const success = params.saved ? "Task saved." : params.updated ? "Task updated." : params.deleted ? "Task deleted." : undefined;

  return (
    <div className="mx-auto max-w-[1200px] space-y-6 p-4 sm:p-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Tasks</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">Keep follow-ups and job-search actions moving forward.</p>
        <Notice error={params.error} success={success} />
      </header>
      <Panel title="Create a task">
        <TaskForm applications={applications ?? []} />
      </Panel>
      <div className="flex gap-2">
        {(["open", "completed", "all"] as const).map((filter) => (
          <Link
            key={filter}
            href={filter === "open" ? "/dashboard/tasks" : `/dashboard/tasks?view=${filter}`}
            className={`rounded-lg px-3 py-2 text-xs font-semibold capitalize ${view === filter ? "bg-[var(--primary)] text-white" : "border border-[var(--border)]"}`}
          >
            {filter}
          </Link>
        ))}
      </div>
      <div className="space-y-3">
        {tasks?.map((task) => (
          <Panel key={task.id} title={task.title} description={<>{task.priority.toUpperCase()} priority{task.due_at ? <> · Due <LocalizedDateTime value={task.due_at} /></> : " · No due date"}</>}>
            {task.description && <p className="mb-3 whitespace-pre-wrap text-sm text-[var(--muted)]">{task.description}</p>}
            <div className="flex flex-wrap gap-2">
              <form action={setTaskCompleted}>
                <input type="hidden" name="id" value={task.id} />
                <input type="hidden" name="completed" value={String(!task.completed)} />
                <button className={secondaryButtonClass}>{task.completed ? "Reopen" : "Mark complete"}</button>
              </form>
              <form action={deleteTask}>
                <input type="hidden" name="id" value={task.id} />
                <button className={`${secondaryButtonClass} text-red-700`}>Delete</button>
              </form>
              <details className="min-w-full border-t border-[var(--border)] pt-3">
                <summary className="cursor-pointer text-xs font-semibold">Edit task</summary>
                <div className="mt-4">
                  <TaskForm applications={applications ?? []} task={task} />
                </div>
              </details>
            </div>
          </Panel>
        ))}
        {!tasks?.length && <p className="rounded-xl border border-dashed border-[var(--border)] p-6 text-sm text-[var(--muted)]">No tasks in this view. Create one above to get started.</p>}
      </div>
    </div>
  );
}
