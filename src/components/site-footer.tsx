import { Link } from "@tanstack/react-router";

import { Logo } from "@/components/logo";
import { SITE_NAME } from "@/data/site";

const linkClass = "text-sm text-muted-foreground transition-colors hover:text-primary";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t bg-card">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 md:grid-cols-[2fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-3 max-w-md text-sm leading-7 text-muted-foreground">
            {SITE_NAME} همراه درسی دانش‌آموزان، معلمان و خانواده‌هاست؛ از کلاس اول تا پایه دوازدهم.
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <h2 className="mb-1 text-sm font-bold">خدمات</h2>
          <Link to="/papers" className={linkClass}>نمونه سوال و جزوه</Link>
          <Link to="/exams" className={linkClass}>آزمون آنلاین</Link>
          <Link to="/questions" className={linkClass}>پرسش و پاسخ</Link>
        </div>
        <div className="flex flex-col gap-2">
          <h2 className="mb-1 text-sm font-bold">راهنما</h2>
          <Link to="/schools" className={linkClass}>مدرسه‌یاب</Link>
          <Link to="/teachers" className={linkClass}>معلمان</Link>
        </div>
      </div>
    </footer>
  );
}
