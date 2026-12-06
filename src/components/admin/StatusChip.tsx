import type { LeadStatus } from "@/lib/admin/types";
import { cn } from "@/lib/utils";

const STATUS_CONFIG: Record<
  LeadStatus,
  { label: string; bg: string; text: string; dot: string }
> = {
  new: {
    label: "New",
    bg: "bg-[#CAF0F8]",
    text: "text-[#03045E]",
    dot: "bg-[#00B4D8]",
  },
  contacted: {
    label: "Contacted",
    bg: "bg-[#FFF1D6]",
    text: "text-[#7A4B00]",
    dot: "bg-[#E0A030]",
  },
  closed: {
    label: "Closed",
    bg: "bg-[#E3F4EA]",
    text: "text-[#14532D]",
    dot: "bg-[#2F9E63]",
  },
};

export function StatusChip({
  status,
  className,
}: {
  status: LeadStatus;
  className?: string;
}) {
  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.new;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-body text-xs font-medium",
        cfg.bg,
        cfg.text,
        className
      )}
    >
      <span
        aria-hidden="true"
        className={cn("h-1.5 w-1.5 shrink-0 rounded-full", cfg.dot)}
      />
      <span>{cfg.label}</span>
    </span>
  );
}
