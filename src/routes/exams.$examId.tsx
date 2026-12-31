import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Check, X } from "lucide-react";
import { useState } from "react";

import { NotFoundBlock, RouteError } from "@/components/route-states";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { getGrade, toFa } from "@/data/catalog";
import { getExam } from "@/data/exams";
import { SITE_NAME } from "@/data/site";
import { scoreExam } from "@/lib/scoring";
import { cardClass } from "@/lib/ui";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/exams/$examId")({
  loader: ({ params }) => {
    const exam = getExam(params.examId);
    if (!exam) throw notFound();
    return exam;
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.title} | ${SITE_NAME}` },
          { name: "description", content: `${loaderData.title}؛ آزمون آنلاین ${loaderData.lesson} با نمره و پاسخ درست.` },
          { property: "og:title", content: `${loaderData.title} | ${SITE_NAME}` },
          { property: "og:description", content: `آزمون آنلاین ${loaderData.lesson} با نمره و پاسخ درست.` },
          { property: "og:type", content: "website" },
          { name: "twitter:card", content: "summary" },
        ]
      : [{ title: `آزمون آنلاین | ${SITE_NAME}` }, { name: "robots", content: "noindex" }],
  }),
  component: ExamPage,
  notFoundComponent: () => <NotFoundBlock message="این آزمون پیدا نشد" />,
  errorComponent: RouteError,
});

function ExamPage() {
  const exam = Route.useLoaderData();
  const grade = getGrade(exam.gradeId);
  const [answers, setAnswers] = useState<(number | null)[]>(() => exam.questions.map(() => null));
  const [submitted, setSubmitted] = useState(false);

  const result = scoreExam(
    exam.questions.map((q) => q.answer),
    answers,
  );
  const answered = answers.filter((a) => a !== null).length;

  function restart() {
    setAnswers(exam.questions.map(() => null));
    setSubmitted(false);
    window.scrollTo({ top: 0 });
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8">
      <Link to="/exams" className="text-sm text-primary hover:underline">
        بازگشت به آزمون‌ها
      </Link>
      <h1 className="mt-3 text-2xl font-extrabold leading-10">{exam.title}</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {grade?.name} · {exam.lesson} · {toFa(exam.questions.length)} پرسش · {toFa(exam.minutes)} دقیقه
      </p>

      {submitted && (
        <div role="status" className={`${cardClass} mt-6 border-primary bg-accent p-5`}>
          <p className="text-lg font-extrabold text-accent-foreground">نمره شما: {toFa(result.percent)} از ۱۰۰</p>
          <p className="mt-1 text-sm text-accent-foreground">
            درست: {toFa(result.correct)} · نادرست: {toFa(result.wrong)} · بی‌پاسخ: {toFa(result.blank)}
          </p>
        </div>
      )}

      <ol className="mt-6 space-y-4">
        {exam.questions.map((q, qi) => {
          const pick = answers[qi] ?? null;
          return (
            <li key={q.text} className={`${cardClass} p-5`}>
              <p id={`q-${qi}`} className="font-bold leading-8">
                <span className="ms-0 me-2 text-primary">{toFa(qi + 1)}.</span>
                {q.text}
              </p>
              <RadioGroup
                dir="rtl"
                aria-labelledby={`q-${qi}`}
                className="mt-3 grid gap-2 sm:grid-cols-2"
                value={pick === null ? "" : String(pick)}
                disabled={submitted}
                onValueChange={(v) => setAnswers((prev) => prev.map((a, i) => (i === qi ? Number(v) : a)))}
              >
                {q.options.map((option, oi) => {
                  const id = `q-${qi}-o-${oi}`;
                  const isAnswer = submitted && oi === q.answer;
                  const isWrongPick = submitted && pick === oi && oi !== q.answer;
                  return (
                    <Label
                      key={option}
                      htmlFor={id}
                      className={cn(
                        "flex cursor-pointer items-center gap-3 rounded-lg border p-3 text-sm font-medium transition-colors",
                        !submitted && "hover:bg-accent",
                        !submitted && pick === oi && "border-primary bg-accent",
                        isAnswer && "border-(--c-green) bg-[color-mix(in_oklab,var(--c-green)_12%,transparent)]",
                        isWrongPick && "border-destructive bg-destructive/10",
                      )}
                    >
                      <RadioGroupItem value={String(oi)} id={id} />
                      <span className="min-w-0 flex-1">{option}</span>
                      {isAnswer && (
                        <span className="inline-flex shrink-0 items-center gap-1 text-xs text-(--c-green)">
                          <Check className="size-4" aria-hidden="true" />
                          پاسخ درست
                        </span>
                      )}
                      {isWrongPick && (
                        <span className="inline-flex shrink-0 items-center gap-1 text-xs text-destructive">
                          <X className="size-4" aria-hidden="true" />
                          پاسخ شما
                        </span>
                      )}
                    </Label>
                  );
                })}
              </RadioGroup>
            </li>
          );
        })}
      </ol>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        {submitted ? (
          <button
            type="button"
            onClick={restart}
            className="rounded-lg bg-primary px-5 py-3 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            آزمون دوباره
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={() => {
                setSubmitted(true);
                window.scrollTo({ top: 0 });
              }}
              className="rounded-lg bg-primary px-5 py-3 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              ثبت و دیدن نتیجه
            </button>
            <span className="text-sm text-muted-foreground">
              {toFa(answered)} از {toFa(exam.questions.length)} پرسش پاسخ داده شده
            </span>
          </>
        )}
      </div>
    </div>
  );
}
