import { Link, useNavigate } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useState, type FormEvent } from "react";

import { AccountMenu } from "@/components/account-menu";
import { Logo } from "@/components/logo";
import { SITE_NAME } from "@/data/site";

const navClass =
  "shrink-0 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground";
const activeProps = { className: "bg-accent text-accent-foreground" };

export function SiteHeader() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const q = query.trim();
    void navigate({ to: "/papers", search: q ? { q } : {} });
  }

  return (
    <header className="sticky top-0 z-40 border-b bg-card/95 backdrop-blur-sm">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
        <Link to="/" aria-label={`${SITE_NAME} - صفحه اصلی`} className="shrink-0">
          <Logo />
        </Link>
        <nav
          aria-label="منوی اصلی"
          className="order-3 -mx-1 flex w-full gap-1 overflow-x-auto lg:order-none lg:mx-0 lg:w-auto"
        >
          <Link to="/" className={navClass} activeProps={activeProps} activeOptions={{ exact: true }}>
            خانه
          </Link>
          <Link to="/papers" className={navClass} activeProps={activeProps}>
            نمونه سوال
          </Link>
          <Link to="/exams" className={navClass} activeProps={activeProps}>
            آزمون آنلاین
          </Link>
          <Link to="/questions" className={navClass} activeProps={activeProps}>
            پرسش و پاسخ
          </Link>
          <Link to="/schools" className={navClass} activeProps={activeProps}>
            مدرسه‌یاب
          </Link>
          <Link to="/teachers" className={navClass} activeProps={activeProps}>
            معلمان
          </Link>
        </nav>
        <form onSubmit={onSubmit} role="search" className="relative ms-auto min-w-0 flex-1 lg:max-w-56">
          <Search
            className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="جستجو در نمونه سوال‌ها و فایل‌ها"
            placeholder={`جستجو در ${SITE_NAME}`}
            className="h-10 w-full rounded-lg border border-input bg-muted ps-9 pe-3 text-sm outline-hidden transition-colors placeholder:text-muted-foreground focus:border-ring focus:bg-card focus:ring-3 focus:ring-ring/20"
          />
        </form>
        <AccountMenu />
      </div>
    </header>
  );
}
