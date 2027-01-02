import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SITE_NAME } from "@/data/site";
import { supabase } from "@/integrations/supabase/client";
import { authQuery } from "@/lib/queries";
import { cardClass } from "@/lib/ui";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: `ورود و ثبت‌نام | ${SITE_NAME}` },
      { name: "description", content: `در ${SITE_NAME} ثبت‌نام کنید، فایل‌های درسی خود را به اشتراک بگذارید و از فروش آن‌ها درآمد داشته باشید.` },
      { property: "og:title", content: `ورود و ثبت‌نام | ${SITE_NAME}` },
      { property: "og:description", content: "ثبت‌نام کنید و فایل‌های درسی خود را به اشتراک بگذارید." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

function errorText(message: string): string {
  if (message.includes("Invalid login credentials")) return "ایمیل یا رمز عبور نادرست است.";
  if (message.includes("Email not confirmed")) return "ابتدا ایمیل خود را از طریق لینک ارسال‌شده تأیید کنید.";
  if (message.includes("already registered")) return "این ایمیل قبلاً ثبت‌نام کرده است. وارد شوید.";
  if (message.toLowerCase().includes("password")) return "رمز عبور مناسب نیست؛ رمز قوی‌تری با حداقل ۶ نویسه انتخاب کنید.";
  if (message.includes("rate limit")) return "تعداد درخواست‌ها زیاد بود. کمی بعد دوباره تلاش کنید.";
  return "مشکلی پیش آمد. دوباره تلاش کنید.";
}

function AuthPage() {
  const { data: user } = useQuery(authQuery);
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [forgot, setForgot] = useState(false);

  async function signIn(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: String(form.get("email")).trim(),
      password: String(form.get("password")),
    });
    setBusy(false);
    if (error) return void toast.error(errorText(error.message));
    void navigate({ to: "/dashboard" });
  }

  async function signUp(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    const { data, error } = await supabase.auth.signUp({
      email: String(form.get("email")).trim(),
      password: String(form.get("password")),
      options: {
        emailRedirectTo: window.location.origin,
        data: { display_name: String(form.get("name")).trim() },
      },
    });
    setBusy(false);
    if (error) return void toast.error(errorText(error.message));
    if (data.session) return void navigate({ to: "/dashboard" });
    setNotice("ثبت‌نام انجام شد. برای فعال شدن حساب، روی لینکی که به ایمیل شما فرستادیم بزنید و بعد وارد شوید.");
  }

  async function sendReset(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    const { error } = await supabase.auth.resetPasswordForEmail(String(form.get("email")).trim(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setBusy(false);
    if (error) return void toast.error(errorText(error.message));
    setNotice("اگر این ایمیل ثبت‌نام کرده باشد، لینک تغییر رمز برایش فرستاده شد.");
  }

  if (user) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <h1 className="text-xl font-extrabold">شما وارد شده‌اید</h1>
        <p className="mt-2 text-sm text-muted-foreground">{user.displayName}</p>
        <Button asChild className="mt-6">
          <Link to="/dashboard">رفتن به پنل من</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-md px-4 py-10">
      <h1 className="text-center text-2xl font-extrabold">ورود و ثبت‌نام</h1>
      <p className="mt-2 text-center text-sm leading-7 text-muted-foreground">
        ثبت‌نام کنید، فایل‌های درسی خود را بگذارید و از فروش آن‌ها سهم بگیرید.
      </p>

      {notice && (
        <p role="status" className="mt-5 rounded-lg border border-primary bg-accent p-4 text-sm leading-7 text-accent-foreground">
          {notice}
        </p>
      )}

      <div className={`${cardClass} mt-6 p-6`}>
        {forgot ? (
          <form onSubmit={sendReset} className="space-y-4">
            <h2 className="font-bold">فراموشی رمز عبور</h2>
            <div className="space-y-2">
              <Label htmlFor="reset-email">ایمیل</Label>
              <Input id="reset-email" name="email" type="email" dir="ltr" required autoComplete="email" />
            </div>
            <Button type="submit" className="w-full" disabled={busy}>
              ارسال لینک تغییر رمز
            </Button>
            <Button type="button" variant="ghost" className="w-full" onClick={() => setForgot(false)}>
              بازگشت به ورود
            </Button>
          </form>
        ) : (
          <Tabs defaultValue="signin" dir="rtl">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="signin">ورود</TabsTrigger>
              <TabsTrigger value="signup">ثبت‌نام</TabsTrigger>
            </TabsList>
            <TabsContent value="signin">
              <form onSubmit={signIn} className="mt-4 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="in-email">ایمیل</Label>
                  <Input id="in-email" name="email" type="email" dir="ltr" required autoComplete="email" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="in-password">رمز عبور</Label>
                  <Input id="in-password" name="password" type="password" dir="ltr" required autoComplete="current-password" />
                </div>
                <Button type="submit" className="w-full" disabled={busy}>
                  ورود به حساب
                </Button>
                <Button type="button" variant="link" className="w-full" onClick={() => setForgot(true)}>
                  رمز عبور را فراموش کرده‌ام
                </Button>
              </form>
            </TabsContent>
            <TabsContent value="signup">
              <form onSubmit={signUp} className="mt-4 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="up-name">نام و نام خانوادگی</Label>
                  <Input id="up-name" name="name" required minLength={2} maxLength={60} autoComplete="name" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="up-email">ایمیل</Label>
                  <Input id="up-email" name="email" type="email" dir="ltr" required autoComplete="email" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="up-password">رمز عبور (حداقل ۶ نویسه)</Label>
                  <Input id="up-password" name="password" type="password" dir="ltr" required minLength={6} autoComplete="new-password" />
                </div>
                <Button type="submit" className="w-full" disabled={busy}>
                  ساخت حساب
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        )}
      </div>
    </div>
  );
}
