import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { DownloadButton } from "@/components/file-actions";
import { EmptyState, PageHeader } from "@/components/page-header";
import { NotFoundBlock, RouteError } from "@/components/route-states";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { getGrade, grades, KIND_LABEL, toFa } from "@/data/catalog";
import { SITE_NAME } from "@/data/site";
import { supabase } from "@/integrations/supabase/client";
import { sellerShare } from "@/lib/earnings";
import { formatDate, formatPrice, storageName } from "@/lib/format";
import { myEarningsQuery, myFilesQuery, myPurchasesQuery, settingsQuery } from "@/lib/queries";
import { cardClass } from "@/lib/ui";

const FILE_MAX = 20 * 1024 * 1024;

export const Route = createFileRoute("/_authenticated/dashboard")({
  loader: async ({ context }) => {
    const qc = context.queryClient;
    await Promise.all([
      qc.ensureQueryData(myFilesQuery(context.userId)),
      qc.ensureQueryData(myPurchasesQuery(context.userId)),
      qc.ensureQueryData(myEarningsQuery(context.userId)),
      qc.ensureQueryData(settingsQuery),
    ]);
  },
  head: () => ({ meta: [{ title: `پنل من | ${SITE_NAME}` }, { name: "robots", content: "noindex" }] }),
  component: DashboardPage,
  errorComponent: RouteError,
  notFoundComponent: () => <NotFoundBlock message="این صفحه پیدا نشد" />,
});

function DashboardPage() {
  const { userId } = Route.useRouteContext();
  const { data: files } = useSuspenseQuery(myFilesQuery(userId));
  const { data: purchases } = useSuspenseQuery(myPurchasesQuery(userId));
  const { data: earnings } = useSuspenseQuery(myEarningsQuery(userId));
  const { data: settings } = useSuspenseQuery(settingsQuery);
  const queryClient = useQueryClient();

  const remove = useMutation({
    mutationFn: async (file: { id: string; storage_path: string }) => {
      await supabase.storage.from("uploads").remove([file.storage_path]);
      const { error } = await supabase.from("files").delete().eq("id", file.id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["my-files", userId] }),
    onError: () => toast.error("حذف فایل انجام نشد."),
  });

  return (
    <>
      <PageHeader title="پنل من" description="فایل‌های خود را بارگذاری کنید، وضعیت بررسی آن‌ها و خریدهایتان را ببینید." />
      <div className="mx-auto w-full max-w-6xl space-y-8 px-4 py-6">
        <dl className="grid gap-3 sm:grid-cols-3">
          <div className={`${cardClass} p-4`}>
            <dt className="text-xs text-muted-foreground">درآمد شما از فروش‌های تأییدشده</dt>
            <dd className="mt-1 text-lg font-extrabold">{toFa(earnings.total)} تومان</dd>
          </div>
          <div className={`${cardClass} p-4`}>
            <dt className="text-xs text-muted-foreground">تعداد فروش تأییدشده</dt>
            <dd className="mt-1 text-lg font-extrabold">{toFa(earnings.sales)}</dd>
          </div>
          <div className={`${cardClass} p-4`}>
            <dt className="text-xs text-muted-foreground">سهم فعلی صاحب فایل از هر فروش</dt>
            <dd className="mt-1 text-lg font-extrabold">{toFa(settings.sellerSharePercent)}٪</dd>
          </div>
        </dl>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <section>
            <h2 className="text-lg font-extrabold">بارگذاری فایل تازه</h2>
            <UploadForm userId={userId} percent={settings.sellerSharePercent} />
          </section>

          <div className="space-y-8">
            <section>
              <h2 className="text-lg font-extrabold">فایل‌های من</h2>
              {files.length === 0 ? (
                <div className="mt-4">
                  <EmptyState>هنوز فایلی بارگذاری نکرده‌اید.</EmptyState>
                </div>
              ) : (
                <ul className="mt-4 space-y-3">
                  {files.map((f) => (
                    <li key={f.id} className={`${cardClass} p-4`}>
                      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                        <h3 className="text-sm font-bold leading-6">{f.title}</h3>
                        <StatusBadge status={f.status} />
                      </div>
                      <p className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
                        <span>{getGrade(f.grade_id)?.name}</span>
                        <span>{f.lesson}</span>
                        <span>{KIND_LABEL[f.kind] ?? f.kind}</span>
                        <span>{formatPrice(f.price_toman)}</span>
                        <span>{formatDate(f.created_at)}</span>
                      </p>
                      {f.review_note && (
                        <p className="mt-2 rounded-md bg-muted p-2 text-xs leading-6">یادداشت مدیر: {f.review_note}</p>
                      )}
                      <div className="mt-3 flex flex-wrap gap-2">
                        <DownloadButton fileId={f.id} label="دریافت" />
                        {f.status !== "approved" && (
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={remove.isPending}
                            onClick={() => remove.mutate({ id: f.id, storage_path: f.storage_path })}
                          >
                            حذف
                          </Button>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section>
              <h2 className="text-lg font-extrabold">خریدهای من</h2>
              {purchases.length === 0 ? (
                <div className="mt-4">
                  <EmptyState>هنوز خریدی ثبت نکرده‌اید.</EmptyState>
                </div>
              ) : (
                <ul className="mt-4 space-y-3">
                  {purchases.map((p) => (
                    <li key={p.id} className={`${cardClass} p-4`}>
                      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                        <h3 className="text-sm font-bold leading-6">{p.files?.title ?? "فایل"}</h3>
                        <StatusBadge status={p.status} />
                      </div>
                      <p className="mt-1.5 text-xs text-muted-foreground">
                        {formatPrice(p.amount_toman)} · {formatDate(p.created_at)}
                      </p>
                      {p.review_note && (
                        <p className="mt-2 rounded-md bg-muted p-2 text-xs leading-6">یادداشت مدیر: {p.review_note}</p>
                      )}
                      {p.status === "approved" && (
                        <div className="mt-3">
                          <DownloadButton fileId={p.file_id} />
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      </div>
    </>
  );
}

function UploadForm({ userId, percent }: { userId: string; percent: number }) {
  const queryClient = useQueryClient();
  const [gradeId, setGradeId] = useState("");
  const [lesson, setLesson] = useState("");
  const [kind, setKind] = useState("paper");
  const [price, setPrice] = useState("0");
  const [formKey, setFormKey] = useState(0);
  const grade = gradeId ? getGrade(Number(gradeId)) : undefined;
  const priceNumber = Math.max(0, Math.floor(Number(price) || 0));

  const upload = useMutation({
    mutationFn: async (form: FormData) => {
      const file = form.get("file");
      if (!(file instanceof File) || file.size === 0) throw new Error("یک فایل انتخاب کنید.");
      if (file.size > FILE_MAX) throw new Error("حجم فایل باید کمتر از ۲۰ مگابایت باشد.");
      if (!grade || !lesson) throw new Error("پایه و درس را انتخاب کنید.");
      const path = storageName(userId, file.name);
      const up = await supabase.storage.from("uploads").upload(path, file, { contentType: file.type });
      if (up.error) throw new Error("بارگذاری انجام نشد. فقط PDF، Word، پاورپوینت، ZIP یا تصویر بفرستید.");
      const { error } = await supabase.from("files").insert({
        owner_id: userId,
        title: String(form.get("title")).trim(),
        description: String(form.get("description")).trim(),
        grade_id: grade.id,
        lesson,
        kind,
        price_toman: priceNumber,
        storage_path: path,
        file_name: file.name.slice(0, 200),
        file_size: file.size,
      });
      if (error) {
        await supabase.storage.from("uploads").remove([path]);
        throw new Error("ثبت فایل انجام نشد. عنوان باید دست‌کم ۳ نویسه باشد.");
      }
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["my-files", userId] });
      setGradeId("");
      setLesson("");
      setPrice("0");
      setFormKey((k) => k + 1);
      toast.success("فایل ثبت شد و پس از تأیید مدیر در سایت نمایش داده می‌شود.");
    },
    onError: (e) => toast.error(e.message),
  });

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    upload.mutate(new FormData(e.currentTarget));
  }

  return (
    <form key={formKey} onSubmit={onSubmit} className={`${cardClass} mt-4 space-y-4 p-5`}>
      <div className="space-y-2">
        <Label htmlFor="up-title">عنوان فایل</Label>
        <Input id="up-title" name="title" required minLength={3} maxLength={200} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="up-desc">توضیح کوتاه</Label>
        <Textarea id="up-desc" name="description" maxLength={2000} rows={3} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="up-grade">پایه</Label>
          <Select
            dir="rtl"
            value={gradeId}
            onValueChange={(v) => {
              setGradeId(v);
              setLesson("");
            }}
          >
            <SelectTrigger id="up-grade" className="w-full">
              <SelectValue placeholder="انتخاب پایه" />
            </SelectTrigger>
            <SelectContent>
              {grades.map((g) => (
                <SelectItem key={g.id} value={String(g.id)}>
                  {g.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="up-lesson">درس</Label>
          <Select dir="rtl" value={lesson} onValueChange={setLesson} disabled={!grade}>
            <SelectTrigger id="up-lesson" className="w-full">
              <SelectValue placeholder="انتخاب درس" />
            </SelectTrigger>
            <SelectContent>
              {(grade?.lessons ?? []).map((l) => (
                <SelectItem key={l} value={l}>
                  {l}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="up-kind">نوع فایل</Label>
          <Select dir="rtl" value={kind} onValueChange={setKind}>
            <SelectTrigger id="up-kind" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="paper">نمونه سوال</SelectItem>
              <SelectItem value="file">فایل آموزشی (جزوه، درسنامه)</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="up-price">قیمت (تومان؛ صفر یعنی رایگان)</Label>
          <Input id="up-price" type="number" dir="ltr" min={0} step={1} value={price} onChange={(e) => setPrice(e.target.value)} />
        </div>
      </div>
      {priceNumber > 0 && (
        <p className="rounded-md bg-accent p-3 text-sm leading-7 text-accent-foreground">
          با سهم فعلی {toFa(percent)}٪، از هر فروش این فایل {toFa(sellerShare(priceNumber, percent))} تومان به شما می‌رسد.
        </p>
      )}
      <div className="space-y-2">
        <Label htmlFor="up-file">فایل (PDF، Word، پاورپوینت، ZIP یا تصویر؛ حداکثر ۲۰ مگابایت)</Label>
        <Input id="up-file" name="file" type="file" required accept=".pdf,.doc,.docx,.ppt,.pptx,.zip,image/*" />
      </div>
      <Button type="submit" className="w-full" disabled={upload.isPending}>
        {upload.isPending ? "در حال بارگذاری…" : "ثبت و ارسال برای تأیید"}
      </Button>
    </form>
  );
}
