import { createFileRoute, Link } from "@tanstack/react-router";
import { ClipboardList, FileText } from "lucide-react";

import { FileActions } from "@/components/file-actions";
import { EmptyState, PageHeader } from "@/components/page-header";
import { NotFoundBlock, RouteError } from "@/components/route-states";
import { getGrade, grades, KIND_LABEL, toFa } from "@/data/catalog";
import { SITE_NAME } from "@/data/site";
import { FILES_PAGE_SIZE, getSiteSettings, listFiles, type FileItem } from "@/lib/files.functions";
import { formatPrice, formatSize } from "@/lib/format";
import { cardClass, chipClass, readGrade, readText, toneStyle } from "@/lib/ui";

type PapersSearch = { grade?: number; lesson?: string; q?: string; kind?: string; page?: number };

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
    const page = Number(search["page"]);
    if (Number.isInteger(page) && page > 1) out.page = page;
    return out;
  },
  loaderDeps: ({ search }) => ({
    grade: search.grade,
    lesson: search.lesson,
    q: search.q,
    kind: search.kind,
    page: search.page,
  }),
  loader: async ({ deps }) => {
    const input: { grade?: number; lesson?: string; q?: string; kind?: string; page?: number } = {};
    if (deps.grade !== undefined) input.grade = deps.grade;
    if (deps.lesson !== undefined) input.lesson = deps.lesson.slice(0, 60);
    if (deps.q !== undefined) input.q = deps.q.slice(0, 100);
    if (deps.kind !== undefined) input.kind = deps.kind.slice(0, 10);
    if (deps.page !== undefined) input.page = Math.min(deps.page, 100000);
    const [result, settings] = await Promise.all([listFiles({ data: input }), getSiteSettings()]);
    return { ...result, paymentInfo: settings.paymentInfo };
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
  errorComponent: RouteError,
  notFoundComponent: () => <NotFoundBlock message="این صفحه پیدا نشد" />,
});

function without<K extends keyof PapersSearch>(s: PapersSearch, ...keys: K[]): PapersSearch {
  const out = { ...s };
  delete out.page;
  for (const k of keys) delete out[k];
  return out;
}

function PapersPage() {
  const search = Route.useSearch();
  const { items, total, failed, paymentInfo } = Route.useLoaderData();
  const kind = search.kind === "paper" || search.kind === "file" ? search.kind : undefined;
  const grade = search.grade !== undefined ? getGrade(search.grade) : undefined;
  const q = search.q;
  const page = search.page ?? 1;
  const lastPage = Math.max(1, Math.ceil(total / FILES_PAGE_SIZE));
  const base = without(search);

  return (
    <>
      <PageHeader
        title="نمونه سوال و جزوه"
        description="فایل‌هایی که معلمان و کاربران سایت به اشتراک گذاشته‌اند؛ بر اساس پایه، درس و نوع فایل پیدا کنید."
      />
      <div className="mx-auto w-full max-w-6xl space-y-4 px-4 py-6">
        <div className="flex flex-wrap gap-2" role="group" aria-label="نوع فایل">
          <Link to="/papers" search={without(search, "kind")} className={chipClass(!kind)}>
            همه
          </Link>
          <Link to="/papers" search={{ ...base, kind: "paper" }} className={chipClass(kind === "paper")}>
            نمونه سوال
          </Link>
          <Link to="/papers" search={{ ...base, kind: "file" }} className={chipClass(kind === "file")}>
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
              <Link key={lesson} to="/papers" search={{ ...base, lesson }} className={chipClass(search.lesson === lesson)}>
                {lesson}
              </Link>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-2 text-sm text-muted-foreground">
          <span>{toFa(total)} مورد پیدا شد</span>
          {q && (
            <span className="inline-flex items-center gap-2 rounded-full bg-accent px-3 py-1 text-accent-foreground">
              جستجو: «{q}»
              <Link to="/papers" search={without(search, "q")} className="font-bold hover:underline">
                حذف
              </Link>
            </span>
          )}
        </div>

        {failed ? (
          <EmptyState>فهرست فایل‌ها بارگذاری نشد. صفحه را دوباره باز کنید.</EmptyState>
        ) : items.length === 0 ? (
          <EmptyState>
            هنوز فایلی با این مشخصات منتشر نشده است. شما هم می‌توانید ثبت‌نام کنید و فایل خود را به اشتراک بگذارید.
          </EmptyState>
        ) : (
          <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {items.map((f) => (
              <FileCard key={f.id} file={f} paymentInfo={paymentInfo} />
            ))}
          </ul>
        )}

        {lastPage > 1 && (
          <nav aria-label="صفحه‌ها" className="flex items-center justify-center gap-3 pt-2 text-sm">
            {page > 1 && (
              <Link to="/papers" search={page - 1 > 1 ? { ...base, page: page - 1 } : base} className={chipClass(false)}>
                صفحه قبل
              </Link>
            )}
            <span className="text-muted-foreground">
              صفحه {toFa(page)} از {toFa(lastPage)}
            </span>
            {page < lastPage && (
              <Link to="/papers" search={{ ...base, page: page + 1 }} className={chipClass(false)}>
                صفحه بعد
              </Link>
            )}
          </nav>
        )}
      </div>
    </>
  );
}

function FileCard({ file, paymentInfo }: { file: FileItem; paymentInfo: string }) {
  const Icon = file.kind === "paper" ? FileText : ClipboardList;
  return (
    <li
      style={toneStyle(file.kind === "paper" ? "var(--c-blue)" : "var(--c-green)")}
      className={`${cardClass} flex flex-col p-4`}
    >
      <div className="flex gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[color-mix(in_oklab,var(--tone)_14%,transparent)] text-(--tone)">
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className="text-sm font-bold leading-6">{file.title}</h2>
          <p className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <span>{getGrade(file.gradeId)?.name}</span>
            <span>{file.lesson}</span>
            <span>{KIND_LABEL[file.kind] ?? file.kind}</span>
            <span>{formatSize(file.fileSize)}</span>
          </p>
          <p className="mt-1 text-xs text-muted-foreground">از {file.ownerName}</p>
        </div>
      </div>
      {file.description && <p className="mt-3 line-clamp-2 text-xs leading-6 text-foreground/80">{file.description}</p>}
      <div className="mt-auto flex items-center justify-between gap-3 pt-4">
        <span className="text-sm font-extrabold text-(--tone)">{formatPrice(file.priceToman)}</span>
        <FileActions file={file} paymentInfo={paymentInfo} />
      </div>
    </li>
  );
}
