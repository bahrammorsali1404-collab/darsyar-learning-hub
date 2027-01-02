import { STATUS_LABEL } from "@/lib/format";
import { cn } from "@/lib/utils";

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold",
        status === "approved" && "bg-[color-mix(in_oklab,var(--c-green)_15%,transparent)] text-(--c-green)",
        status === "pending" && "bg-[color-mix(in_oklab,var(--c-orange)_15%,transparent)] text-(--c-orange)",
        status === "rejected" && "bg-destructive/10 text-destructive",
      )}
    >
      {STATUS_LABEL[status] ?? status}
    </span>
  );
}
