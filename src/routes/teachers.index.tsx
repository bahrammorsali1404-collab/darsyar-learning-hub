import { createFileRoute, Link } from "@tanstack/react-router";

import { PageHeader } from "@/components/page-header";
import { toFa } from "@/data/catalog";
import { teachers } from "@/data/directory";
import { SITE_NAME } from "@/data/site";
import { cardClass } from "@/lib/ui";

export const Route = createFileRoute("/teachers/")({
  head: () => ({
    meta: [
      { title: `معلمان | ${SITE_NAME}` },
      { name: "description", content: "با معلمان درس‌های مختلف، سابقه و مدرسهٔ آن‌ها آشنا شوید." },
      { property: "og:title", content: `معلمان | ${SITE_NAME}` },
      { property: "og:description", content: "با معلمان درس‌های مختلف، سابقه و مدرسهٔ آن‌ها آشنا شوید." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: TeachersPage,
});

function TeachersPage() {
  return (
    <>
      <PageHeader title="معلمان" description="با معلمان درس‌های مختلف، سابقه و مدرسهٔ آن‌ها آشنا شوید." />
      <div className="mx-auto w-full max-w-6xl px-4 py-6">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {teachers.map((t) => (
            <li key={t.id}>
              <Link
                to="/teachers/$teacherId"
                params={{ teacherId: t.id }}
                className={`${cardClass} flex h-full items-start gap-4 p-5 transition-colors hover:border-primary`}
              >
                <span
                  aria-hidden="true"
                  className="flex size-12 shrink-0 items-center justify-center rounded-full bg-accent text-lg font-extrabold text-accent-foreground"
                >
                  {t.name.charAt(0)}
                </span>
                <span className="min-w-0">
                  <span className="block font-bold">{t.name}</span>
                  <span className="mt-1 block text-xs text-muted-foreground">
                    معلم {t.subject} · {t.stage} · {t.city}
                  </span>
                  <span className="mt-1 block text-xs text-muted-foreground">{toFa(t.years)} سال سابقه</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
