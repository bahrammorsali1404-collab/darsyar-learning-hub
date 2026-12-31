import { createFileRoute, Link } from "@tanstack/react-router";
import { ClipboardList, FileText } from "lucide-react";
import { useState } from "react";

import { EmptyState, PageHeader } from "@/components/page-header";
import { getGrade, grades, papers, toFa } from "@/data/catalog";
import { SITE_NAME } from "@/data/site";
import { cardClass, chipClass, readGrade, readText, toneStyle } from "@/lib/ui";

type PapersSearch = { grade?: number; lesson?: string; q?: string; kind?: string };

const PAGE_SIZE = 18;

export const Route = createFileRoute("/papers")({
  validateSearch: (search: Record<string, unknown>): PapersSearch => {
    const out: PapersSearch = {};
    const grade = readGrade(search);
    const lesson = readText(search, "lesson");
    const q = readText(search, "q");
    const kind = readText(search, "kind");
    if (grade !== undefined) out.grade = grade;
    if (lesson !== undefined) out.lesson = lesson;
    if (q !== undefined) out.q = q;
    if (kind !== undefined) out.kind = kind;
    return out;
  },
  head: () => ({
    meta: [
      { title: `نمونه سوال و جزوه | ${SITE_NAME}` },
      { name: "description", content: "نمونه سوال امتحانی، جزوه و درسنامه به تفکیک پایه و درس." },
      { property: "og:title", content: `نمونه سوال و جزوه | ${SITE_NAME}` },
      { property: "og:description", content: "نمونه سوال امتحانی، جزوه و درسنامه به تفکیک پایه و درس." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PapersPage,
});

function without<K extends keyof PapersSearch>(s: PapersSearch, ...keys: K[]): PapersSearch {
  const out = { ...s };
  for (const k of keys) delete out[k];
  return out;
}

function PapersPage() {
  const search = Route.useSearch();
  const kind = search.kind === "paper" || search.kind === "file" ? search.kind : undefined;
  const grade = search.grade !== undefined ? getGrade(search.grade) : undefined;
  const q = search.q;

  const results = papers.filter(
    (p) =>
      (!grade || p.gradeId === grade.id) &&
      (!search.lesson || p.lesson === search.lesson) &&
      (!kind || p.kind === kind) &&
      (!q || p.title.includes(q)),
  );

  return (
    <>
      <PageHeader
        title="نمونه سوال و جزوه"
        description="نمونه سوال‌های امتحانی و فایل‌های آموزشی را بر اساس پایه، درس و نوع فایل پیدا کنید."
      />
      <div className="mx-auto w-full max-w-6xl space-y-4 px-4 py-6">
        <div className="flex flex-wrap gap-2" role="group" aria-label="نوع فایل">
          <Link to="/papers" search={without(search, "kind")} className={chipClass(!kind)}>
            همه
          </Link>
          <Link to="/papers" search={{ ...search, kind: "paper" }} className={chipClass(kind === "paper")}>
            نمونه سوال
          </Link>
          <Link to="/papers" search={{ ...search, kind: "file" }} className={chipClass(kind === "file")}>
            فایل آموزشی
          </Link>
        </div>

        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1" role="group" aria-label="پایه">
          <Link to="/papers" search={without(search, "grade", "lesson")} className={chipClass(!grade)}>
            همه پایه‌ها
          </Link>
          {grades.map((g) => (
            <Link
              key={g.id}
              to="/papers"
              search={{ ...without(search, "lesson"), grade: g.id }}
              className={chipClass(grade?.id === g.id)}
            >
              {g.name}
            </Link>
          ))}
        </div>

        {grade && (
          <div className="flex flex-wrap gap-2" role="group" aria-label="درس">
            <Link to="/papers" search={without(search, "lesson")} className={chipClass(!search.lesson)}>
              همه درس‌ها
            </Link>
            {grade.lessons.map((lesson) => (
              <Link
                key={lesson}
                to="/papers"
                search={{ ...search, lesson }}
                className={chipClass(search.lesson === lesson)}
              >
                {lesson}
              </Link>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-2 text-sm text-muted-foreground">
          <span>{toFa(results.length)} مورد پیدا شد</span>
          {q && (
            <span className="inline-flex items-center gap-2 rounded-full bg-accent px-3 py-1 text-accent-foreground">
              جستجو: «{q}»
              <Link to="/papers" search={without(search, "q")} className="font-bold hover:underline">
                حذف
              </Link>
            </span>
          )}
        </div>

        <PaperList key={JSON.stringify(search)} ids={results.map((p) => p.id)} />
      </div>
    </>
  );
}

function PaperList({ ids }: { ids: string[] }) {
  const [limit, setLimit] = useState(PAGE_SIZE);
  const wanted = new Set(ids.slice(0, limit));
  const shown = papers.filter((p) => wanted.has(p.id));

  if (ids.length === 0) {
    return <EmptyState>موردی با این مشخصات پیدا نشد. فیلترها را تغییر دهید.</EmptyState>;
  }

  return (
    <>
      <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {shown.map((p) => {
          const g = getGrade(p.gradeId);
          const Icon = p.kind === "paper" ? FileText : ClipboardList;
          return (
            <li
              key={p.id}
              style={toneStyle(p.kind === "paper" ? "var(--c-blue)" : "var(--c-green)")}
              className={`${cardClass} flex gap-3 p-4`}
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[color-mix(in_oklab,var(--tone)_14%,transparent)] text-(--tone)">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2 className="text-sm font-bold leading-6">{p.title}</h2>
                <p className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
                  <span>{g?.name}</span>
                  <span>{p.lesson}</span>
                  <span>{toFa(p.pages)} صفحه</span>
                  {p.hasAnswers && <span className="font-medium text-(--tone)">با پاسخنامه</span>}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
      {limit < ids.length && (
        <div className="pt-2 text-center">
          <button
            type="button"
            onClick={() => setLimit((n) => n + PAGE_SIZE)}
            className="rounded-lg border bg-card px-5 py-2.5 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground"
          >
            نمایش بیشتر
          </button>
        </div>
      )}
    </>
  );
}
