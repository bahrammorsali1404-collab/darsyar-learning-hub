import { createFileRoute, Link } from "@tanstack/react-router";

import { EmptyState, PageHeader } from "@/components/page-header";
import { getGrade, grades, toFa } from "@/data/catalog";
import { qaItems } from "@/data/questions";
import { SITE_NAME } from "@/data/site";
import { cardClass, chipClass, readGrade, toneStyle } from "@/lib/ui";

export const Route = createFileRoute("/questions")({
  validateSearch: (search: Record<string, unknown>): { grade?: number } => {
    const grade = readGrade(search);
    return grade !== undefined ? { grade } : {};
  },
  head: () => ({
    meta: [
      { title: `پرسش و پاسخ درسی | ${SITE_NAME}` },
      { name: "description", content: "پرسش‌های درسی دانش‌آموزان و پاسخ معلمان و هم‌کلاسی‌ها، به تفکیک پایه." },
      { property: "og:title", content: `پرسش و پاسخ درسی | ${SITE_NAME}` },
      { property: "og:description", content: "پرسش‌های درسی دانش‌آموزان و پاسخ معلمان و هم‌کلاسی‌ها." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: QuestionsPage,
});

function QuestionsPage() {
  const { grade } = Route.useSearch();
  const results = qaItems.filter((q) => grade === undefined || q.gradeId === grade);

  return (
    <>
      <PageHeader
        title="پرسش و پاسخ"
        description="پرسش‌های درسی دانش‌آموزان و پاسخ‌هایی که معلمان و هم‌کلاسی‌ها داده‌اند."
      />
      <div className="mx-auto w-full max-w-4xl space-y-5 px-4 py-6">
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1" role="group" aria-label="پایه">
          <Link to="/questions" search={{}} className={chipClass(grade === undefined)}>
            همه پایه‌ها
          </Link>
          {grades.map((g) => (
            <Link key={g.id} to="/questions" search={{ grade: g.id }} className={chipClass(grade === g.id)}>
              {g.name}
            </Link>
          ))}
        </div>

        {results.length === 0 ? (
          <EmptyState>هنوز پرسشی برای این پایه ثبت نشده است.</EmptyState>
        ) : (
          <ul className="space-y-4">
            {results.map((item) => {
              const g = getGrade(item.gradeId);
              return (
                <li key={item.id} style={toneStyle(g?.tone ?? "var(--c-blue)")} className={`${cardClass} p-5`}>
                  <p className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <span className="rounded-full bg-[color-mix(in_oklab,var(--tone)_14%,transparent)] px-2.5 py-0.5 font-bold text-(--tone)">
                      {g?.name} · {item.lesson}
                    </span>
                    <span>پرسش از {item.asker}</span>
                    <span>{toFa(item.answers.length)} پاسخ</span>
                  </p>
                  <h2 className="mt-3 text-base font-bold leading-8">{item.title}</h2>
                  <ul className="mt-3 space-y-3">
                    {item.answers.map((a) => (
                      <li key={a.author} className="rounded-lg border-s-4 border-(--tone) bg-muted/60 p-4">
                        <p className="text-xs font-bold text-foreground">{a.author}</p>
                        <p className="mt-1.5 text-sm leading-7 text-foreground/90">{a.text}</p>
                      </li>
                    ))}
                  </ul>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </>
  );
}
