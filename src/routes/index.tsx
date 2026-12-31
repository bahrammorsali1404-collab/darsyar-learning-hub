import { createFileRoute, Link } from "@tanstack/react-router";
import {
  BookOpenCheck,
  ClipboardList,
  FileText,
  GraduationCap,
  MessagesSquare,
  School as SchoolIcon,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";

import heroImage from "@/assets/hero-student.jpg";
import { grades, papers, toFa, type Grade } from "@/data/catalog";
import { schools, teachers } from "@/data/directory";
import { exams } from "@/data/exams";
import { qaItems } from "@/data/questions";
import { SITE_NAME, SITE_TAGLINE } from "@/data/site";
import { cardClass, toneStyle } from "@/lib/ui";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: `${SITE_NAME} | ${SITE_TAGLINE}` },
      {
        name: "description",
        content: `${SITE_NAME}: نمونه سوال، جزوه، آزمون آنلاین، پرسش و پاسخ و مدرسه‌یاب برای کلاس اول تا پایه دوازدهم.`,
      },
      { property: "og:title", content: `${SITE_NAME} | ${SITE_TAGLINE}` },
      {
        property: "og:description",
        content: "نمونه سوال، جزوه، آزمون آنلاین، پرسش و پاسخ و مدرسه‌یاب برای همه پایه‌ها.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const tileClass =
  "group flex flex-col items-center gap-2 rounded-xl p-2 text-center transition-transform hover:-translate-y-0.5";

function Tile({ icon: Icon, label, count, tone }: { icon: LucideIcon; label: string; count: number; tone: string }) {
  return (
    <>
      <span
        style={toneStyle(tone)}
        className="relative flex size-16 items-center justify-center rounded-2xl bg-(--tone) text-primary-foreground shadow-card"
      >
        <Icon className="size-7" aria-hidden="true" />
        <span className="absolute -bottom-2 rounded-full border-2 border-background bg-(--tone) px-2 text-[11px] font-bold leading-5">
          {toFa(count)}
        </span>
      </span>
      <span className="mt-1 text-sm font-medium text-foreground group-hover:text-primary">{label}</span>
    </>
  );
}

function Stat({ icon: Icon, value, label, tone, children }: { icon: LucideIcon; value: number; label: string; tone: string; children?: ReactNode }) {
  return (
    <div style={toneStyle(tone)} className="flex flex-col items-center gap-1 px-1 py-3 text-center">
      <Icon className="size-4 text-(--tone)" aria-hidden="true" />
      <span className="text-base font-bold">{toFa(value)}</span>
      <span className="text-[11px] text-muted-foreground">{label}</span>
      {children}
    </div>
  );
}

function GradeCard({ grade }: { grade: Grade }) {
  const gradePapers = papers.filter((p) => p.gradeId === grade.id);
  const paperCount = gradePapers.filter((p) => p.kind === "paper").length;
  const fileCount = gradePapers.length - paperCount;
  const examCount = exams.filter((e) => e.gradeId === grade.id).length;
  const qaCount = qaItems.filter((q) => q.gradeId === grade.id).length;

  return (
    <article style={toneStyle(grade.tone)} className={`${cardClass} flex flex-col p-5`}>
      <div className="flex items-center justify-between gap-3">
        <Link
          to="/grades/$gradeId"
          params={{ gradeId: String(grade.id) }}
          className="flex min-w-0 items-center gap-2.5 text-(--tone) hover:underline"
        >
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-(--tone) text-sm font-bold text-primary-foreground">
            {toFa(grade.id)}
          </span>
          <h3 className="truncate text-lg font-bold">{grade.name}</h3>
        </Link>
        <span className="shrink-0 rounded-full bg-muted px-2.5 py-0.5 text-xs text-muted-foreground">{grade.stage}</span>
      </div>

      <p className="mt-3 text-sm leading-7 text-muted-foreground">
        {grade.lessons.slice(0, 4).map((lesson, i) => (
          <span key={lesson}>
            {i > 0 && "، "}
            <Link to="/papers" search={{ grade: grade.id, lesson }} className="hover:text-primary">
              {lesson}
            </Link>
          </span>
        ))}
        <Link
          to="/grades/$gradeId"
          params={{ gradeId: String(grade.id) }}
          className="ms-2 font-medium text-primary hover:underline"
        >
          بیشتر
        </Link>
      </p>

      <div className="mt-4 grid grid-cols-4 divide-x divide-border rounded-lg bg-muted/60 rtl:divide-x-reverse">
        <Stat icon={FileText} value={paperCount} label="نمونه سوال" tone="var(--c-blue)" />
        <Stat icon={ClipboardList} value={fileCount} label="فایل آموزشی" tone="var(--c-green)" />
        <Stat icon={MessagesSquare} value={qaCount} label="پرسش و پاسخ" tone="var(--c-orange)" />
        <Stat icon={BookOpenCheck} value={examCount} label="آزمون آنلاین" tone="var(--c-indigo)" />
      </div>

      <div className="mt-4 border-t pt-4">
        <h4 className="text-xs font-bold text-(--tone)">تازه‌ترین‌ها</h4>
        <ol className="mt-2 space-y-2">
          {gradePapers.slice(0, 3).map((p, i) => (
            <li key={p.id} className="flex items-start gap-2 text-sm leading-6">
              <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-muted text-[11px] text-muted-foreground">
                {toFa(i + 1)}
              </span>
              <span className="min-w-0">{p.title}</span>
            </li>
          ))}
        </ol>
      </div>
    </article>
  );
}

function Index() {
  const paperCount = papers.filter((p) => p.kind === "paper").length;

  return (
    <>
      <section className="bg-(image:--gradient-hero) text-primary-foreground">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-8 px-4 py-10 md:grid-cols-[1.1fr_1fr] md:py-14">
          <div>
            <p className="inline-flex rounded-full bg-primary-foreground/15 px-3 py-1 text-xs font-medium">
              از کلاس اول تا پایه دوازدهم
            </p>
            <h1 className="mt-4 text-3xl font-extrabold leading-[1.5] md:text-4xl md:leading-[1.5]">
              درس خواندن با {SITE_NAME} ساده‌تر است
            </h1>
            <p className="mt-3 max-w-md text-sm leading-7 text-primary-foreground/85 md:text-base md:leading-8">
              نمونه سوال و جزوه پیدا کن، آزمون آنلاین بده و جواب پرسش‌های درسی‌ات را همین‌جا ببین.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/exams"
                className="inline-flex items-center justify-center rounded-lg bg-primary-deep px-5 py-3 text-sm font-bold text-primary-foreground shadow-card transition-colors hover:bg-primary-deep/90"
              >
                شروع آزمون آنلاین
              </Link>
              <Link
                to="/papers"
                className="inline-flex items-center justify-center rounded-lg bg-brand-accent px-5 py-3 text-sm font-bold text-primary-deep shadow-card transition-opacity hover:opacity-90"
              >
                دیدن نمونه سوال‌ها
              </Link>
            </div>
          </div>
          <img
            src={heroImage}
            alt="دانش‌آموزی که با تبلت درس می‌خواند"
            width={1472}
            height={1104}
            fetchPriority="high"
            className="mx-auto aspect-4/3 w-full max-w-md rounded-3xl object-cover shadow-card ring-4 ring-primary-foreground/20"
          />
        </div>
      </section>

      <section aria-label="خدمات" className="mx-auto w-full max-w-6xl px-4 pt-8">
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          <Link to="/papers" search={{ kind: "paper" }} className={tileClass}>
            <Tile icon={FileText} label="نمونه سوال" count={paperCount} tone="var(--c-blue)" />
          </Link>
          <Link to="/papers" search={{ kind: "file" }} className={tileClass}>
            <Tile icon={ClipboardList} label="فایل آموزشی" count={papers.length - paperCount} tone="var(--c-green)" />
          </Link>
          <Link to="/exams" className={tileClass}>
            <Tile icon={BookOpenCheck} label="آزمون آنلاین" count={exams.length} tone="var(--c-indigo)" />
          </Link>
          <Link to="/questions" className={tileClass}>
            <Tile icon={MessagesSquare} label="پرسش و پاسخ" count={qaItems.length} tone="var(--c-orange)" />
          </Link>
          <Link to="/schools" className={tileClass}>
            <Tile icon={SchoolIcon} label="مدرسه‌یاب" count={schools.length} tone="var(--c-cyan)" />
          </Link>
          <Link to="/teachers" className={tileClass}>
            <Tile icon={GraduationCap} label="معلمان" count={teachers.length} tone="var(--c-purple)" />
          </Link>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 pt-10">
        <h2 className="text-xl font-extrabold">پایه‌های تحصیلی</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {grades.map((grade) => (
            <GradeCard key={grade.id} grade={grade} />
          ))}
        </div>
      </section>
    </>
  );
}
