import { createFileRoute, Link, notFound } from "@tanstack/react-router";

import { NotFoundBlock, RouteError } from "@/components/route-states";
import { getSchool, teachers } from "@/data/directory";
import { SITE_NAME } from "@/data/site";
import { cardClass } from "@/lib/ui";

export const Route = createFileRoute("/schools/$schoolId")({
  loader: ({ params }) => {
    const school = getSchool(params.schoolId);
    if (!school) throw notFound();
    return school;
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.name} | ${SITE_NAME}` },
          { name: "description", content: loaderData.about },
          { property: "og:title", content: `${loaderData.name} | ${SITE_NAME}` },
          { property: "og:description", content: loaderData.about },
          { property: "og:type", content: "website" },
          { name: "twitter:card", content: "summary" },
        ]
      : [{ title: `مدرسه | ${SITE_NAME}` }, { name: "robots", content: "noindex" }],
  }),
  component: SchoolPage,
  notFoundComponent: () => <NotFoundBlock message="این مدرسه پیدا نشد" />,
  errorComponent: RouteError,
});

function SchoolPage() {
  const school = Route.useLoaderData();
  const staff = teachers.filter((t) => t.schoolId === school.id);
  const facts = [
    ["شهر", school.city],
    ["مقطع", school.stage],
    ["نوع مدرسه", school.kind],
    ["دانش‌آموزان", school.students],
  ] as const;

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8">
      <Link to="/schools" className="text-sm text-primary hover:underline">
        بازگشت به مدرسه‌ها
      </Link>
      <h1 className="mt-3 text-2xl font-extrabold leading-10 md:text-3xl">{school.name}</h1>
      <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {facts.map(([label, value]) => (
          <div key={label} className={`${cardClass} p-4`}>
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="mt-1 font-bold">{value}</dd>
          </div>
        ))}
      </dl>

      <section className="mt-8">
        <h2 className="text-lg font-extrabold">درباره مدرسه</h2>
        <p className="mt-3 text-sm leading-8 text-foreground/90">{school.about}</p>
        <ul className="mt-4 flex flex-wrap gap-2">
          {school.features.map((f) => (
            <li key={f} className="rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground">
              {f}
            </li>
          ))}
        </ul>
      </section>

      {staff.length > 0 && (
        <section className="mt-8">
          <h2 className="text-lg font-extrabold">معلمان این مدرسه</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {staff.map((t) => (
              <li key={t.id}>
                <Link
                  to="/teachers/$teacherId"
                  params={{ teacherId: t.id }}
                  className={`${cardClass} block p-4 transition-colors hover:border-primary`}
                >
                  <span className="font-bold">{t.name}</span>
                  <span className="mt-1 block text-xs text-muted-foreground">معلم {t.subject}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
