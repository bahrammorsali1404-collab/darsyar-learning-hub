import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Download } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { getDownloadUrl } from "@/lib/files.functions";
import { formatPrice, storageName } from "@/lib/format";
import { authQuery, myPurchasesQuery } from "@/lib/queries";

const RECEIPT_MAX = 5 * 1024 * 1024;

export function useDownload() {
  const download = useServerFn(getDownloadUrl);
  return useMutation({
    mutationFn: (fileId: string) => download({ data: { fileId } }),
    onSuccess: ({ url }) => {
      if (url) window.location.assign(url);
      else toast.error("اجازه دریافت این فایل را ندارید یا فایل در دسترس نیست.");
    },
    onError: () => toast.error("دریافت فایل انجام نشد. دوباره تلاش کنید."),
  });
}

export function DownloadButton({ fileId, label = "دریافت فایل" }: { fileId: string; label?: string }) {
  const download = useDownload();
  return (
    <Button size="sm" disabled={download.isPending} onClick={() => download.mutate(fileId)}>
      <Download aria-hidden="true" />
      {label}
    </Button>
  );
}

type Target = { id: string; title: string; priceToman: number; ownerId: string };

export function FileActions({ file, paymentInfo }: { file: Target; paymentInfo: string }) {
  const { data: user } = useQuery(authQuery);
  const purchases = useQuery({ ...myPurchasesQuery(user?.id ?? ""), enabled: Boolean(user) });

  if (!user) {
    return (
      <Button asChild size="sm" variant="outline">
        <Link to="/auth">{file.priceToman > 0 ? "ورود برای خرید" : "ورود برای دریافت"}</Link>
      </Button>
    );
  }
  if (file.priceToman <= 0 || file.ownerId === user.id || user.isAdmin) {
    return <DownloadButton fileId={file.id} />;
  }

  const mine = (purchases.data ?? []).filter((p) => p.file_id === file.id);
  if (mine.some((p) => p.status === "approved")) return <DownloadButton fileId={file.id} />;
  if (mine.some((p) => p.status === "pending")) {
    return <span className="text-xs font-medium text-muted-foreground">فیش شما در انتظار تأیید مدیر است</span>;
  }
  return <BuyDialog file={file} userId={user.id} paymentInfo={paymentInfo} />;
}

function BuyDialog({ file, userId, paymentInfo }: { file: Target; userId: string; paymentInfo: string }) {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();

  const submit = useMutation({
    mutationFn: async (form: FormData) => {
      const receipt = form.get("receipt");
      if (!(receipt instanceof File) || receipt.size === 0) throw new Error("تصویر فیش را انتخاب کنید.");
      if (receipt.size > RECEIPT_MAX) throw new Error("حجم تصویر فیش باید کمتر از ۵ مگابایت باشد.");
      const path = storageName(userId, receipt.name);
      const up = await supabase.storage.from("receipts").upload(path, receipt, { contentType: receipt.type });
      if (up.error) throw new Error("بارگذاری تصویر فیش انجام نشد. فقط تصویر یا PDF بفرستید.");
      const { error } = await supabase.from("purchases").insert({
        file_id: file.id,
        buyer_id: userId,
        tracking_code: String(form.get("tracking")).trim(),
        paid_amount_toman: Math.max(0, Math.floor(Number(form.get("amount")) || 0)),
        paid_on: String(form.get("paidOn")).trim().slice(0, 20),
        receipt_path: path,
      });
      if (error) {
        throw new Error(
          error.code === "23505"
            ? "برای این فایل قبلاً فیش ثبت کرده‌اید یا این شماره پیگیری قبلاً استفاده شده است."
            : "ثبت فیش انجام نشد. دوباره تلاش کنید.",
        );
      }
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["my-purchases", userId] });
      setOpen(false);
      toast.success("فیش ثبت شد. پس از تأیید مدیر می‌توانید فایل را دریافت کنید.");
    },
    onError: (e) => toast.error(e.message),
  });

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    submit.mutate(new FormData(e.currentTarget));
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm">خرید</Button>
      </DialogTrigger>
      <DialogContent dir="rtl" className="text-start">
        <DialogHeader className="text-start sm:text-start">
          <DialogTitle className="leading-8">خرید «{file.title}»</DialogTitle>
          <DialogDescription className="leading-7">
            مبلغ {formatPrice(file.priceToman)} را واریز کنید و مشخصات فیش را اینجا ثبت کنید. پس از تأیید مدیر، فایل برای شما
            باز می‌شود.
          </DialogDescription>
        </DialogHeader>
        <div className="rounded-lg bg-muted p-3 text-sm leading-7 whitespace-pre-line">
          {paymentInfo || "مدیر سایت هنوز اطلاعات حساب واریز را ثبت نکرده است."}
        </div>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="buy-amount">مبلغ واریزی (تومان)</Label>
              <Input id="buy-amount" name="amount" type="number" dir="ltr" min={0} step={1} required defaultValue={file.priceToman} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="buy-date">تاریخ واریز</Label>
              <Input id="buy-date" name="paidOn" required maxLength={20} placeholder="۱۴۰۵/۱۰/۱۲" />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="buy-tracking">شماره پیگیری</Label>
            <Input id="buy-tracking" name="tracking" dir="ltr" required minLength={3} maxLength={60} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="buy-receipt">تصویر فیش (تصویر یا PDF، حداکثر ۵ مگابایت)</Label>
            <Input id="buy-receipt" name="receipt" type="file" accept="image/*,application/pdf" required />
          </div>
          <Button type="submit" className="w-full" disabled={submit.isPending}>
            {submit.isPending ? "در حال ثبت…" : "ثبت فیش"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
