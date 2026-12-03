"use client";

import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { useState } from "react";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  CalendarDays,
  GripVertical,
  MapPin,
} from "lucide-react";
import { updateBoardApplicationStatus } from "./actions";

const columns = [
  { id: "wishlist", label: "Wishlist", color: "bg-slate-400" },
  { id: "applied", label: "Applied", color: "bg-indigo-500" },
  { id: "screening", label: "Screening", color: "bg-sky-500" },
  { id: "interview", label: "Interview", color: "bg-amber-500" },
  { id: "assessment", label: "Assessment", color: "bg-violet-500" },
  { id: "offer", label: "Offer", color: "bg-emerald-500" },
  { id: "rejected", label: "Rejected", color: "bg-rose-500" },
] as const;

export type BoardApplication = {
  id: string;
  company_name: string;
  job_title: string;
  status: (typeof columns)[number]["id"];
  location: string | null;
  application_date: string;
  posting_url: string | null;
};

export function KanbanBoard({
  applications: initialApplications,
}: {
  applications: BoardApplication[];
}) {
  const [applications, setApplications] = useState(initialApplications);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor),
  );

  async function handleDragEnd(event: DragEndEvent) {
    const applicationId = String(event.active.id);
    const targetStatus = event.over?.id;
    if (typeof targetStatus !== "string") return;
    const targetColumn = columns.find((column) => column.id === targetStatus);
    if (!targetColumn) return;

    const application = applications.find((item) => item.id === applicationId);
    if (!application || application.status === targetColumn.id || pendingId) return;

    const previousStatus = application.status;
    setErrorMessage(null);
    setPendingId(applicationId);
    setApplications((current) =>
      current.map((item) =>
        item.id === applicationId
          ? { ...item, status: targetColumn.id }
          : item,
      ),
    );

    try {
      const result = await updateBoardApplicationStatus(
        applicationId,
        targetColumn.id,
      );
      if (result.error) {
        setApplications((current) =>
          current.map((item) =>
            item.id === applicationId
              ? { ...item, status: previousStatus }
              : item,
          ),
        );
        setErrorMessage(result.error);
      }
    } catch (error) {
      setApplications((current) =>
        current.map((item) =>
          item.id === applicationId
            ? { ...item, status: previousStatus }
            : item,
        ),
      );
      setErrorMessage(
        error instanceof Error
            ? error.message
            : "The status update failed unexpectedly. Please try again.",
      );
    } finally {
      setPendingId(null);
    }
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[var(--muted)]">
          Drag an application to another stage to update its status.
        </p>
        <p className="text-xs font-medium text-[var(--muted)]">
          {applications.length} active{" "}
          {applications.length === 1 ? "application" : "applications"}
        </p>
      </div>

      {errorMessage && (
        <p
          role="alert"
          className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {errorMessage}
        </p>
      )}

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragEnd={handleDragEnd}
      >
        <div className="-mx-4 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6">
          <div className="flex min-h-[calc(100vh-220px)] items-start gap-4">
            {columns.map((column) => (
              <BoardColumn
                key={column.id}
                column={column}
                applications={applications.filter(
                  (application) => application.status === column.id,
                )}
                pendingId={pendingId}
              />
            ))}
          </div>
        </div>
      </DndContext>
    </div>
  );
}

function BoardColumn({
  column,
  applications,
  pendingId,
}: {
  column: (typeof columns)[number];
  applications: BoardApplication[];
  pendingId: string | null;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id });

  return (
    <section
      ref={setNodeRef}
      aria-label={`${column.label} applications`}
      className={`w-[280px] shrink-0 rounded-xl border p-3 transition-colors ${
        isOver
          ? "border-[var(--primary)] bg-[var(--primary)]/5 shadow-[0_0_0_3px_rgba(91,97,230,.08)]"
          : "border-[var(--border)] bg-[var(--surface-muted)]/75"
      }`}
    >
      <header className="mb-3 flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <span className={`size-2 rounded-full ${column.color}`} />
          <h2 className="text-sm font-semibold">{column.label}</h2>
        </div>
        <span className="rounded-full bg-[var(--surface)] px-2 py-0.5 text-xs text-[var(--muted)]">
          {applications.length}
        </span>
      </header>

      <div className="min-h-28 space-y-2">
        {applications.length === 0 && (
          <p className="rounded-lg border border-dashed border-[var(--border)] px-3 py-5 text-center text-xs text-[var(--muted)]">
            Drop applications here
          </p>
        )}
        {applications.map((application) => (
          <ApplicationCard
            key={application.id}
            application={application}
            disabled={pendingId !== null}
          />
        ))}
      </div>
    </section>
  );
}

function ApplicationCard({
  application,
  disabled,
}: {
  application: BoardApplication;
  disabled: boolean;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    isDragging,
  } = useDraggable({ id: application.id, disabled });

  return (
    <article
      ref={setNodeRef}
      style={{
        transform: transform
          ? `translate3d(${transform.x}px, ${transform.y}px, 0)`
          : undefined,
      }}
      className={`rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] p-3 shadow-[var(--shadow-sm)] transition-shadow ${
        isDragging ? "z-10 opacity-60 shadow-lg" : "hover:shadow-md"
      }`}
    >
      <div className="flex items-start gap-2">
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[var(--primary)]/10 text-[var(--primary)]">
          <BriefcaseBusiness size={15} />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 text-sm font-semibold">
            {application.job_title}
          </h3>
          <p className="mt-1 truncate text-xs text-[var(--muted)]">
            {application.company_name}
          </p>
        </div>
        <button
          type="button"
          {...attributes}
          {...listeners}
          disabled={disabled}
          aria-label={`Move ${application.job_title} at ${application.company_name}`}
          className="touch-none cursor-grab rounded p-1 text-[var(--muted)] hover:bg-[var(--surface-muted)] active:cursor-grabbing disabled:cursor-wait"
        >
          <GripVertical size={16} />
        </button>
        {application.posting_url && (
          <a
            href={application.posting_url}
            target="_blank"
            rel="noreferrer"
            aria-label={`Open job posting for ${application.job_title}`}
            className="rounded p-1 text-[var(--muted)] hover:text-[var(--primary)]"
          >
            <ArrowUpRight size={15} />
          </a>
        )}
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 border-t border-[var(--border)] pt-2 text-[11px] text-[var(--muted)]">
        <span className="flex min-w-0 items-center gap-1 truncate">
          {application.location && <MapPin size={12} />}
          {application.location || "No location"}
        </span>
        <span className="flex shrink-0 items-center gap-1">
          <CalendarDays size={12} />
          {application.application_date}
        </span>
      </div>
    </article>
  );
}
