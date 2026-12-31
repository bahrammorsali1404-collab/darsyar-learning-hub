import type { CSSProperties } from "react";

import { cn } from "@/lib/utils";

/** Sets the --tone variable that tone-aware classes (bg-(--tone), text-(--tone)) read. */
export function toneStyle(tone: string): CSSProperties {
  return { ["--tone" as string]: tone };
}

export function chipClass(active: boolean): string {
  return cn(
    "inline-flex shrink-0 items-center rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
    active
      ? "border-primary bg-primary text-primary-foreground"
      : "border-border bg-card text-foreground hover:bg-accent hover:text-accent-foreground",
  );
}

export const cardClass = "rounded-xl border bg-card shadow-card";

export function readGrade(search: Record<string, unknown>): number | undefined {
  const g = Number(search["grade"]);
  return Number.isInteger(g) && g >= 1 && g <= 12 ? g : undefined;
}

export function readText(search: Record<string, unknown>, key: string): string | undefined {
  const v = search[key];
  if (typeof v === "string" && v.trim()) return v.trim();
  if (typeof v === "number") return String(v);
  return undefined;
}
