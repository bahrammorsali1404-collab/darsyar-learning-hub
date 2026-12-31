import { Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";

const btn =
  "inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90";

export function NotFoundBlock({ message }: { message: string }) {
  return (
    <div className="mx-auto max-w-md px-4 py-20 text-center">
      <h1 className="text-xl font-bold">{message}</h1>
      <p className="mt-2 text-sm text-muted-foreground">نشانی را بررسی کنید یا به صفحه اصلی برگردید.</p>
      <Link to="/" className={`${btn} mt-6`}>بازگشت به خانه</Link>
    </div>
  );
}

export function RouteError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="mx-auto max-w-md px-4 py-20 text-center">
      <h1 className="text-xl font-bold">این صفحه بارگذاری نشد</h1>
      <p className="mt-2 text-sm text-muted-foreground">مشکلی پیش آمد. دوباره تلاش کنید.</p>
      <button
        type="button"
        className={`${btn} mt-6`}
        onClick={() => {
          void router.invalidate();
          reset();
        }}
      >
        تلاش دوباره
      </button>
    </div>
  );
}
