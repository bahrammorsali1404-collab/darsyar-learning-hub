import { createFileRoute, Link } from "@tanstack/react-router";
import { MapPin } from "lucide-react";

import { EmptyState, PageHeader } from "@/components/page-header";
import { schools } from "@/data/directory";
import { SITE_NAME } from "@/data/site";
import { cardClass, chipClass, readText } from "@/lib/ui";

export const Route = createFileRoute("/schools/")({
  validateSearch: (search: Record<string, unknown>): { city?: string } => {
    const city = readText(search, "city");
    return city !== undefined ? { city } : {};
  },
  head: () => ({
    meta: [
      { title: `مدرسه‌یاب | ${SITE_NAME}` },
      { name: "description", content: "فهرست مدرسه‌ها به تفکیک شهر و مقطع، همراه با صفحه معرفی هر مدرسه." },
      { property: "og:title", content: `مدرسه‌یاب | ${SITE_NAME}` },
      { property: "og:description", content: "فهرست مدرسه‌ها به تفکیک شهر و مقطع، همراه با صفحه معرفی هر مدرسه." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SchoolsPage,
});

function SchoolsPage() {
  const { city } = Route.useSearch();
  const cities = [...new Set(schools.map((s) => s.city))];
  const results = schools.filter((s) => !city || s.city === city);

  return (
    <>
      <PageHeader title="مدرسه‌یاب" description="مدرسه‌ها را بر اساس شهر ببینید و با هر مدرسه بیشتر آشنا شوید." />
      <div className="mx-auto w-full max-w-6xl space-y-5 px-4 py-6">
        <div className="flex flex-wrap gap-2" role="group" aria-label="شهر">
          <Link to="/schools" search={{}} className={chipClass(!city)}>
            همه شهرها
          </Link>
          {cities.map((c) => (
            <Link key={c} to="/schools" search={{ city: c }} className={chipClass(city === c)}>
              {c}
            </Link>
          ))}
        </div>
        {results.length === 0 ? (
          <EmptyState>مدرسه‌ای در این شهر ثبت نشده است.</EmptyState>
        ) : (
          <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {results.map((s) => (
              <li key={s.id}>
                <Link
                  to="/schools/$schoolId"
                  params={{ schoolId: s.id }}
                  className={`${cardClass} block h-full p-5 transition-colors hover:border-primary`}
                >
                  <h2 className="text-base font-bold leading-7">{s.name}</h2>
                  <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="size-3.5" aria-hidden="true" />
                      {s.city}
                    </span>
                    <span>{s.stage}</span>
                    <span>{s.kind}</span>
                    <span>{s.students}</span>
                  </p>
                  <p className="mt-3 line-clamp-2 text-sm leading-7 text-muted-foreground">{s.about}</p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
