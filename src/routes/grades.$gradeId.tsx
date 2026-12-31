import { createFileRoute, Link, notFound } from "@tanstack/react-router";

import { NotFoundBlock, RouteError } from "@/components/route-states";
import { getGrade, papers, toFa } from "@/data/catalog";
import { exams } from "@/data/exams";
import { qaItems } from "@/data/questions";
import { SITE_NAME } from "@/data/site";
import { cardClass, toneStyle } from "@/lib/ui";

export const Route = createFileRoute("/grades/$gradeId")({
  loader: ({ params }) => {
    const grade = /^\d+$/.test(params.gradeId) ? getGrade(Number(params.gradeId)) : undefined;
    if (!grade) throw notFound();
    return grade;
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.name} | ${SITE_NAME}` },
          { name: "description", content: `نمونه سوال، جزوه، آزمون آنلاین و پرسش و پاسخ ${loaderData.name}.` },
          { property: "og:title", content: `${loaderData.name} | ${SITE_NAME}` },
          { property: "og:description", content: `نمونه سوال، جزوه، آزمون آنلاین و پرسش و پاسخ ${loaderData.name}.` },
          { property: "og:type", content: "website" },
          { name: "twitter:card", content: "summary" },
        ]
      : [{ title: `پایه تحصیلی | ${SITE_NAME}` }, { name: "robots", content: "noindex" }],
  }),
  component: GradePage,
  notFoundComponent: () => <NotFoundBlock message="این پایه پیدا نشد" />,
  errorComponent: RouteError,
});

function GradePage() {
  const grade = Route.useLoaderData();
  const gradeExams = exams.filter((e) => e.gradeId === grade.id);
  const gradeQa = qaItems.filter((q) => q.gradeId === grade.id);

  return (
    <div style={toneStyle(grade.tone)}>
      <div className="border-b bg-card">
        <div className="mx-auto flex w-full max-w-6xl items-center gap-4 px-4 py-8">
          <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-(--tone) text-2xl font-extrabold text-primary-foreground">
            {toFa(grade.id)}
          </span>
          <div className="min-w-0">
            <h1 className="text-2xl font-extrabold text-(--tone) md:text-3xl">{grade.name}</h1>
            <p className="mt-1 text-sm text-muted-foreground">{grade.stage}</p>
          </div>
        </div>
      </div>

      <div className="mx-auto w-full max-w-6xl space-y-10 px-4 py-8">
        <section>
          <h2 className="text-lg font-extrabold">درس‌ها</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {grade.lessons.map((lesson) => {
              const count = papers.filter((p) => p.gradeId === grade.id && p.lesson === lesson).length;
              return (
                <li key={lesson}>
                  <Link
                    to="/papers"
                    search={{ grade: grade.id, lesson }}
                    className={`${cardClass} flex items-center justify-between gap-3 p-4 transition-colors hover:border-(--tone)`}
                  >
                    <span className="font-bold">{lesson}</span>
                    <span className="shrink-0 text-xs text-muted-foreground">{toFa(count)} فایل</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-extrabold">آزمون‌های آنلاین</h2>
          {gradeExams.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">هنوز آزمونی برای این پایه ثبت نشده است.</p>
          ) : (
            <ul className="mt-4 grid gap-3 md:grid-cols-2">
              {gradeExams.map((exam) => (
                <li key={exam.id}>
                  <Link
                    to="/exams/$examId"
                    params={{ examId: exam.id }}
                    className={`${cardClass} block p-4 font-bold leading-7 transition-colors hover:border-(--tone)`}
                  >
                    {exam.title}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section>
          <h2 className="text-lg font-extrabold">پرسش و پاسخ</h2>
          {gradeQa.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">هنوز پرسشی برای این پایه ثبت نشده است.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {gradeQa.map((item) => (
                <li key={item.id}>
                  <Link
                    to="/questions"
                    search={{ grade: grade.id }}
                    className={`${cardClass} block p-4 transition-colors hover:border-(--tone)`}
                  >
                    <span className="font-bold leading-7">{item.title}</span>
                    <span className="mt-1 block text-xs text-muted-foreground">
                      {item.lesson} · {toFa(item.answers.length)} پاسخ
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
