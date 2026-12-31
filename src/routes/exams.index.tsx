import { createFileRoute, Link } from "@tanstack/react-router";
import { Clock, ListChecks } from "lucide-react";

import { EmptyState, PageHeader } from "@/components/page-header";
import { getGrade, grades, toFa } from "@/data/catalog";
import { exams } from "@/data/exams";
import { SITE_NAME } from "@/data/site";
import { cardClass, chipClass, readGrade, toneStyle } from "@/lib/ui";

export const Route = createFileRoute("/exams/")({
  validateSearch: (search: Record<string, unknown>): { grade?: number } => {
    const grade = readGrade(search);
    return grade !== undefined ? { grade } : {};
  },
  head: () => ({
    meta: [
      { title: `آزمون آنلاین | ${SITE_NAME}` },
      { name: "description", content: "آزمون‌های تستی آنلاین با نمره و پاسخ درست، برای پایه‌های مختلف." },
      { property: "og:title", content: `آزمون آنلاین | ${SITE_NAME}` },
      { property: "og:description", content: "آزمون‌های تستی آنلاین با نمره و پاسخ درست، برای پایه‌های مختلف." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ExamsPage,
});

function ExamsPage() {
  const { grade } = Route.useSearch();
  const results = exams.filter((e) => grade === undefined || e.gradeId === grade);

  return (
    <>
      <PageHeader
        title="آزمون آنلاین"
        description="یک آزمون انتخاب کنید، به پرسش‌ها پاسخ دهید و بلافاصله نمره و پاسخ‌های درست را ببینید."
      />
      <div className="mx-auto w-full max-w-6xl space-y-5 px-4 py-6">
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1" role="group" aria-label="پایه">
          <Link to="/exams" search={{}} className={chipClass(grade === undefined)}>
            همه پایه‌ها
          </Link>
          {grades.map((g) => (
            <Link key={g.id} to="/exams" search={{ grade: g.id }} className={chipClass(grade === g.id)}>
              {g.name}
            </Link>
          ))}
        </div>

        {results.length === 0 ? (
          <EmptyState>هنوز آزمونی برای این پایه ثبت نشده است.</EmptyState>
        ) : (
          <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {results.map((exam) => {
              const g = getGrade(exam.gradeId);
              return (
                <li key={exam.id} style={toneStyle(g?.tone ?? "var(--c-blue)")} className={`${cardClass} flex flex-col p-5`}>
                  <span className="self-start rounded-full bg-[color-mix(in_oklab,var(--tone)_14%,transparent)] px-2.5 py-0.5 text-xs font-bold text-(--tone)">
                    {g?.name} · {exam.lesson}
                  </span>
                  <h2 className="mt-3 text-base font-bold leading-7">{exam.title}</h2>
                  <p className="mt-2 flex gap-4 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <ListChecks className="size-4" aria-hidden="true" />
                      {toFa(exam.questions.length)} پرسش
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="size-4" aria-hidden="true" />
                      {toFa(exam.minutes)} دقیقه
                    </span>
                  </p>
                  <Link
                    to="/exams/$examId"
                    params={{ examId: exam.id }}
                    className="mt-4 inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary/90"
                  >
                    شروع آزمون
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </>
  );
}
