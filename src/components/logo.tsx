import { SITE_NAME } from "@/data/site";

export function Logo() {
  return (
    <span className="inline-flex items-center gap-2">
      <svg viewBox="0 0 32 32" className="size-8 shrink-0" aria-hidden="true">
        <rect width="32" height="32" rx="9" className="fill-primary" />
        <path
          d="M9 21.5c2.2 1.6 4.5 2.4 7 2.4s4.8-.8 7-2.4"
          className="stroke-brand-accent"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="16" cy="12.5" r="4" className="fill-primary-foreground" />
      </svg>
      <span className="text-2xl font-extrabold tracking-tight text-foreground">{SITE_NAME}</span>
    </span>
  );
}
