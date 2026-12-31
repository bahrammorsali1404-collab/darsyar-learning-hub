import { createFileRoute, Link, notFound } from "@tanstack/react-router";

import { NotFoundBlock, RouteError } from "@/components/route-states";
import { toFa } from "@/data/catalog";
import { getSchool, getTeacher } from "@/data/directory";
import { SITE_NAME } from "@/data/site";
import { cardClass } from "@/lib/ui";

export const Route = createFileRoute("/teachers/$teacherId")({
  loader: ({ params }) => {
    const teacher = getTeacher(params.teacherId);
    if (!teacher) throw notFound();
    return teacher;
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.name}، معلم ${loaderData.subject} | ${SITE_NAME}` },
          { name: "description", content: loaderData.about },
          { property: "og:title", content: `${loaderData.name}، معلم ${loaderData.subject} | ${SITE_NAME}` },
          { property: "og:description", content: loaderData.about },
          { property: "og:type", content: "profile" },
          { name: "twitter:card", content: "summary" },
        ]
      : [{ title: `معلم | ${SITE_NAME}` }, { name: "robots", content: "noindex" }],
  }),
  component: TeacherPage,
  notFoundComponent: () => <NotFoundBlock message="این معلم پیدا نشد" />,
  errorComponent: RouteError,
});

function TeacherPage() {
  const teacher = Route.useLoaderData();
  const school = getSchool(teacher.schoolId);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8">
      <Link to="/teachers" className="text-sm text-primary hover:underline">
        بازگشت به معلمان
      </Link>
      <div className={`${cardClass} mt-4 p-6`}>
        <div className="flex items-center gap-4">
          <span
            aria-hidden="true"
            className="flex size-16 shrink-0 items-center justify-center rounded-full bg-accent text-2xl font-extrabold text-accent-foreground"
          >
            {teacher.name.charAt(0)}
          </span>
          <div className="min-w-0">
            <h1 className="text-2xl font-extrabold">{teacher.name}</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              معلم {teacher.subject} · {teacher.stage} · {teacher.city}
            </p>
          </div>
        </div>
        <p className="mt-5 text-sm leading-8 text-foreground/90">{teacher.about}</p>
        <dl className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg bg-muted/60 p-4">
            <dt className="text-xs text-muted-foreground">سابقه تدریس</dt>
            <dd className="mt-1 font-bold">{toFa(teacher.years)} سال</dd>
          </div>
          {school && (
            <div className="rounded-lg bg-muted/60 p-4">
              <dt className="text-xs text-muted-foreground">مدرسه</dt>
              <dd className="mt-1 font-bold">
                <Link to="/schools/$schoolId" params={{ schoolId: school.id }} className="text-primary hover:underline">
                  {school.name}
                </Link>
              </dd>
            </div>
          )}
        </dl>
      </div>
    </div>
  );
}
