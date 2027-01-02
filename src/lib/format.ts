import { toFa } from "@/data/catalog";

export function formatPrice(toman: number): string {
  return toman <= 0 ? "رایگان" : `${toFa(toman)} تومان`;
}

export function formatSize(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${toFa(Math.round((bytes / 1024 / 1024) * 10) / 10)} مگابایت`;
  return `${toFa(Math.max(1, Math.round(bytes / 1024)))} کیلوبایت`;
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("fa-IR", { year: "numeric", month: "long", day: "numeric" });
}

export const STATUS_LABEL: Record<string, string> = {
  pending: "در انتظار تأیید",
  approved: "تأیید شده",
  rejected: "رد شده",
};

export function storageName(userId: string, fileName: string): string {
  const raw = fileName.includes(".") ? (fileName.split(".").pop() ?? "") : "";
  const ext = raw.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 8);
  return `${userId}/${crypto.randomUUID()}${ext ? `.${ext}` : ""}`;
}
