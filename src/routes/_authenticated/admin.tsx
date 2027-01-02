import { useMutation, useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { type FormEvent } from "react";
import { toast } from "sonner";

import { DownloadButton } from "@/components/file-actions";
import { EmptyState, PageHeader } from "@/components/page-header";
import { NotFoundBlock, RouteError } from "@/components/route-states";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { getGrade, KIND_LABEL, toFa } from "@/data/catalog";
import { SITE_NAME } from "@/data/site";
import { supabase } from "@/integrations/supabase/client";
import { formatDate, formatPrice, formatSize } from "@/lib/format";
import { adminFilesQuery, adminPurchasesQuery, adminUsersQuery, authQuery, settingsQuery } from "@/lib/queries";
import { cardClass } from "@/lib/ui";

export const Route = createFileRoute("/_authenticated/admin")({
  beforeLoad: async ({ context }) => {
    const { data } = await supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (data !== true) throw redirect({ to: "/dashboard" });
  },
  loader: async ({ context }) => {
    const qc = context.queryClient;
    await Promise.all([
      qc.ensureQueryData(settingsQuery),
      qc.ensureQueryData(adminFilesQuery),
      qc.ensureQueryData(adminPurchasesQuery),
      qc.ensureQueryData(adminUsersQuery),
    ]);
  },
  head: () => ({ meta: [{ title: `پنل مدیر | ${SITE_NAME}` }, { name: "robots", content: "noindex" }] }),
  component: AdminPage,
  errorComponent: RouteError,
  notFoundComponent: () => <NotFoundBlock message="این صفحه پیدا نشد" />,
});

function decision(e: FormEvent<HTMLFormElement>) {
  e.preventDefault();
  const submitter = (e.nativeEvent as SubmitEvent).submitter;
  const status = submitter instanceof HTMLButtonElement && submitter.value === "approved" ? "approved" : "rejected";
  const note = String(new FormData(e.currentTarget).get("note") ?? "").trim().slice(0, 500);
  return { status, note };
}

function AdminPage() {
  const { data: files } = useSuspenseQuery(adminFilesQuery);
  const { data: purchases } = useSuspenseQuery(adminPurchasesQuery);
  const { data: users } = useSuspenseQuery(adminUsersQuery);

  return (
    <>
      <PageHeader title="پنل مدیر" description="فایل‌ها و فیش‌ها را بررسی کنید، سهم صاحب فایل را تعیین کنید و کاربران را ببینید." />
      <div className="mx-auto w-full max-w-6xl px-4 py-6">
        <Tabs defaultValue="files" dir="rtl">
          <TabsList className="h-auto flex-wrap justify-start">
            <TabsTrigger value="files">فایل‌های در انتظار ({toFa(files.length)})</TabsTrigger>
            <TabsTrigger value="receipts">فیش‌های در انتظار ({toFa(purchases.length)})</TabsTrigger>
            <TabsTrigger value="settings">سهم و اطلاعات واریز</TabsTrigger>
            <TabsTrigger value="users">کاربران ({toFa(users.total)})</TabsTrigger>
          </TabsList>
          <TabsContent value="files" className="mt-5">
            <PendingFiles />
          </TabsContent>
          <TabsContent value="receipts" className="mt-5">
            <PendingReceipts />
          </TabsContent>
          <TabsContent value="settings" className="mt-5">
            <SettingsForm />
          </TabsContent>
          <TabsContent value="users" className="mt-5">
            <UsersList />
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}

function ReviewForm({ id, onSubmit, busy }: { id: string; onSubmit: (e: FormEvent<HTMLFormElement>) => void; busy: boolean }) {
  return (
    <form onSubmit={onSubmit} className="mt-3 flex flex-wrap items-end gap-2">
      <div className="min-w-0 flex-1 space-y-1">
        <Label htmlFor={`note-${id}`} className="text-xs">
          یادداشت برای کاربر (اختیاری)
        </Label>
        <Input id={`note-${id}`} name="note" maxLength={500} />
      </div>
      <Button type="submit" size="sm" value="approved" disabled={busy}>
        تأیید
      </Button>
      <Button type="submit" size="sm" variant="outline" value="rejected" disabled={busy}>
        رد
      </Button>
    </form>
  );
}

function PendingFiles() {
  const { data: files } = useSuspenseQuery(adminFilesQuery);
  const queryClient = useQueryClient();
  const review = useMutation({
    mutationFn: async (v: { id: string; status: string; note: string }) => {
      const { error } = await supabase.from("files").update({ status: v.status, review_note: v.note }).eq("id", v.id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin", "files"] }),
    onError: () => toast.error("ثبت نتیجه بررسی انجام نشد."),
  });

  if (files.length === 0) return <EmptyState>فایلی در انتظار بررسی نیست.</EmptyState>;
  return (
    <ul className="space-y-3">
      {files.map((f) => (
        <li key={f.id} className={`${cardClass} p-4`}>
          <h3 className="text-sm font-bold leading-6">{f.title}</h3>
          <p className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <span>از {f.profiles?.display_name || "کاربر"}</span>
            <span>{getGrade(f.grade_id)?.name}</span>
            <span>{f.lesson}</span>
            <span>{KIND_LABEL[f.kind] ?? f.kind}</span>
            <span>{formatPrice(f.price_toman)}</span>
            <span>{formatSize(Number(f.file_size))}</span>
            <span>{formatDate(f.created_at)}</span>
          </p>
          {f.description && <p className="mt-2 text-sm leading-7">{f.description}</p>}
          <div className="mt-3">
            <DownloadButton fileId={f.id} label="دیدن فایل" />
          </div>
          <ReviewForm id={f.id} busy={review.isPending} onSubmit={(e) => review.mutate({ id: f.id, ...decision(e) })} />
        </li>
      ))}
    </ul>
  );
}

function PendingReceipts() {
  const { data: purchases } = useSuspenseQuery(adminPurchasesQuery);
  const queryClient = useQueryClient();

  const review = useMutation({
    mutationFn: async (v: { id: string; status: string; note: string }) => {
      const { data, error } = await supabase
        .from("purchases")
        .update({ status: v.status, review_note: v.note })
        .eq("id", v.id)
        .eq("status", "pending")
        .select("id");
      if (error) throw new Error("ثبت نتیجه انجام نشد.");
      if ((data ?? []).length === 0) throw new Error("این فیش قبلاً بررسی شده است.");
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["admin", "purchases"] }),
    onError: (e) => toast.error(e.message),
  });

  const openReceipt = useMutation({
    mutationFn: async (path: string) => {
      const { data, error } = await supabase.storage.from("receipts").createSignedUrl(path, 120);
      if (error || !data) throw new Error("تصویر فیش باز نشد.");
      window.open(data.signedUrl, "_blank", "noopener");
    },
    onError: (e) => toast.error(e.message),
  });

  if (purchases.length === 0) return <EmptyState>فیشی در انتظار بررسی نیست.</EmptyState>;
  return (
    <ul className="space-y-3">
      {purchases.map((p) => (
        <li key={p.id} className={`${cardClass} p-4`}>
          <h3 className="text-sm font-bold leading-6">{p.files?.title ?? "فایل"}</h3>
          <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2 text-xs sm:grid-cols-3">
            <div>
              <dt className="text-muted-foreground">خریدار</dt>
              <dd className="font-medium">{p.profiles?.display_name || "کاربر"}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">قیمت فایل</dt>
              <dd className="font-medium">{formatPrice(p.amount_toman)}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">مبلغ اعلام‌شده</dt>
              <dd className="font-medium">{toFa(p.paid_amount_toman)} تومان</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">تاریخ واریز</dt>
              <dd className="font-medium">{p.paid_on || "—"}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">شماره پیگیری</dt>
              <dd className="font-medium" dir="ltr">
                {p.tracking_code}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">سهم صاحب فایل ({toFa(p.seller_share_percent)}٪)</dt>
              <dd className="font-medium">{toFa(p.seller_amount_toman)} تومان</dd>
            </div>
          </dl>
          <div className="mt-3">
            <Button size="sm" variant="outline" disabled={openReceipt.isPending} onClick={() => openReceipt.mutate(p.receipt_path)}>
              دیدن تصویر فیش
            </Button>
          </div>
          <ReviewForm id={p.id} busy={review.isPending} onSubmit={(e) => review.mutate({ id: p.id, ...decision(e) })} />
        </li>
      ))}
    </ul>
  );
}

function SettingsForm() {
  const { data: settings } = useSuspenseQuery(settingsQuery);
  const queryClient = useQueryClient();
  const save = useMutation({
    mutationFn: async (form: FormData) => {
      const percent = Math.floor(Number(form.get("percent")));
      if (!Number.isFinite(percent) || percent < 0 || percent > 100) throw new Error("درصد باید عددی بین ۰ تا ۱۰۰ باشد.");
      const { data, error } = await supabase
        .from("site_settings")
        .update({
          seller_share_percent: percent,
          payment_info: String(form.get("paymentInfo")).trim().slice(0, 1000),
          updated_at: new Date().toISOString(),
        })
        .eq("id", true)
        .select("id");
      if (error || (data ?? []).length === 0) throw new Error("ذخیره تنظیمات انجام نشد.");
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["settings"] });
      toast.success("تنظیمات ذخیره شد.");
    },
    onError: (e) => toast.error(e.message),
  });

  return (
    <form
      className={`${cardClass} max-w-xl space-y-4 p-5`}
      onSubmit={(e) => {
        e.preventDefault();
        save.mutate(new FormData(e.currentTarget));
      }}
    >
      <div className="space-y-2">
        <Label htmlFor="set-percent">سهم صاحب فایل از هر فروش (درصد)</Label>
        <Input id="set-percent" name="percent" type="number" dir="ltr" min={0} max={100} step={1} required defaultValue={settings.sellerSharePercent} />
        <p className="text-xs leading-6 text-muted-foreground">
          این درصد برای خریدهای تازه به کار می‌رود؛ سهم خریدهای ثبت‌شدهٔ قبلی تغییر نمی‌کند.
        </p>
      </div>
      <div className="space-y-2">
        <Label htmlFor="set-payment">اطلاعات واریز که به خریدار نشان داده می‌شود</Label>
        <Textarea id="set-payment" name="paymentInfo" rows={4} maxLength={1000} defaultValue={settings.paymentInfo} placeholder="شماره کارت، نام صاحب حساب و ..." />
      </div>
      <Button type="submit" disabled={save.isPending}>
        ذخیره تنظیمات
      </Button>
    </form>
  );
}

function UsersList() {
  const { data } = useSuspenseQuery(adminUsersQuery);
  const { data: me } = useQuery(authQuery);
  const queryClient = useQueryClient();
  const toggle = useMutation({
    mutationFn: async (u: { id: string; isAdmin: boolean }) => {
      const { error } = u.isAdmin
        ? await supabase.from("user_roles").delete().eq("user_id", u.id).eq("role", "admin")
        : await supabase.from("user_roles").insert({ user_id: u.id, role: "admin" });
      if (error) throw new Error(error.message);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin", "users"] }),
    onError: () => toast.error("تغییر نقش انجام نشد."),
  });

  return (
    <ul className="space-y-2">
      {data.users.map((u) => (
        <li key={u.id} className={`${cardClass} grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-4`}>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold">
              {u.display_name || "بدون نام"}
              {u.isAdmin && <span className="ms-2 rounded-full bg-accent px-2 py-0.5 text-xs text-accent-foreground">مدیر</span>}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">عضویت: {formatDate(u.created_at)}</p>
          </div>
          {u.id !== me?.id && (
            <Button size="sm" variant="outline" disabled={toggle.isPending} onClick={() => toggle.mutate({ id: u.id, isAdmin: u.isAdmin })}>
              {u.isAdmin ? "برداشتن نقش مدیر" : "مدیر کن"}
            </Button>
          )}
        </li>
      ))}
    </ul>
  );
}
