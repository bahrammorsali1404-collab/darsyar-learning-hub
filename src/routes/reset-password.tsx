import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SITE_NAME } from "@/data/site";
import { supabase } from "@/integrations/supabase/client";
import { cardClass } from "@/lib/ui";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: `تغییر رمز عبور | ${SITE_NAME}` },
      { name: "description", content: "رمز عبور تازه‌ای برای حساب خود انتخاب کنید." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [state, setState] = useState<"checking" | "ready" | "invalid">("checking");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const fromLink = window.location.hash.includes("type=recovery");
    void supabase.auth.getSession().then(({ data }) => {
      setState(fromLink || data.session ? "ready" : "invalid");
    });
  }, []);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const password = String(new FormData(e.currentTarget).get("password"));
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) return void toast.error("رمز تغییر نکرد. رمز قوی‌تری انتخاب کنید یا دوباره لینک بگیرید.");
    toast.success("رمز عبور تغییر کرد.");
    void navigate({ to: "/dashboard" });
  }

  return (
    <div className="mx-auto w-full max-w-md px-4 py-10">
      <h1 className="text-center text-2xl font-extrabold">تغییر رمز عبور</h1>
      <div className={`${cardClass} mt-6 p-6`}>
        {state === "checking" && <p className="text-sm text-muted-foreground">در حال بررسی لینک…</p>}
        {state === "invalid" && (
          <div className="space-y-4 text-sm leading-7">
            <p>این لینک معتبر نیست یا زمان آن گذشته است.</p>
            <Button asChild>
              <Link to="/auth">دریافت لینک تازه</Link>
            </Button>
          </div>
        )}
        {state === "ready" && (
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="new-password">رمز عبور تازه (حداقل ۶ نویسه)</Label>
              <Input id="new-password" name="password" type="password" dir="ltr" required minLength={6} autoComplete="new-password" />
            </div>
            <Button type="submit" className="w-full" disabled={busy}>
              ذخیره رمز تازه
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
