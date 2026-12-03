import { BriefcaseBusiness } from "lucide-react";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[var(--primary)] text-white shadow-[0_8px_24px_rgba(89,101,242,.22)]">
        <BriefcaseBusiness size={18} strokeWidth={2.2} />
      </span>
      {!compact && <span className="text-[15px] font-semibold tracking-tight">CareerFlow</span>}
    </div>
  );
}
