import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const FILES_PAGE_SIZE = 18;

export type FileItem = {
  id: string;
  title: string;
  description: string;
  gradeId: number;
  lesson: string;
  kind: string;
  priceToman: number;
  fileSize: number;
  ownerId: string;
  ownerName: string;
};

const listInput = z.object({
  grade: z.number().int().min(1).max(12).optional(),
  lesson: z.string().max(60).optional(),
  kind: z.string().max(10).optional(),
  q: z.string().max(100).optional(),
  page: z.number().int().min(1).max(100000).optional(),
});

export const listFiles = createServerFn({ method: "GET" })
  .inputValidator((d) => listInput.parse(d))
  .handler(async ({ data }): Promise<{ items: FileItem[]; total: number; failed: boolean }> => {
    const { supabasePublic } = await import("@/integrations/supabase/client.server");
    const page = data.page ?? 1;
    const from = (page - 1) * FILES_PAGE_SIZE;

    let query = supabasePublic
      .from("files")
      .select("id,title,description,grade_id,lesson,kind,price_toman,file_size,owner_id,profiles(display_name)", {
        count: "exact",
      })
      .eq("status", "approved");
    if (data.grade !== undefined) query = query.eq("grade_id", data.grade);
    if (data.lesson) query = query.eq("lesson", data.lesson);
    if (data.kind === "paper" || data.kind === "file") query = query.eq("kind", data.kind);
    if (data.q) query = query.ilike("title", `%${data.q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`);

    const { data: rows, count, error } = await query
      .order("created_at", { ascending: false })
      .order("id")
      .range(from, from + FILES_PAGE_SIZE - 1);

    if (error) {
      if (error.code === "PGRST103") return { items: [], total: count ?? 0, failed: false };
      console.error("listFiles failed", error.message);
      return { items: [], total: 0, failed: true };
    }

    return {
      total: count ?? 0,
      failed: false,
      items: (rows ?? []).map((r) => ({
        id: r.id,
        title: r.title,
        description: r.description,
        gradeId: r.grade_id,
        lesson: r.lesson,
        kind: r.kind,
        priceToman: r.price_toman,
        fileSize: Number(r.file_size),
        ownerId: r.owner_id,
        ownerName: r.profiles?.display_name || "کاربر",
      })),
    };
  });

export type FileCount = { gradeId: number; kind: string; n: number };

export const getFileCounts = createServerFn({ method: "GET" }).handler(async (): Promise<FileCount[]> => {
  const { supabasePublic } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabasePublic.rpc("file_counts");
  if (error) {
    console.error("file_counts failed", error.message);
    return [];
  }
  return (data ?? []).map((r) => ({ gradeId: r.grade_id, kind: r.kind, n: Number(r.n) }));
});

export const getSiteSettings = createServerFn({ method: "GET" }).handler(
  async (): Promise<{ sellerSharePercent: number; paymentInfo: string }> => {
    const { supabasePublic } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabasePublic
      .from("site_settings")
      .select("seller_share_percent,payment_info")
      .limit(1)
      .maybeSingle();
    if (error) console.error("site_settings failed", error.message);
    return { sellerSharePercent: data?.seller_share_percent ?? 0, paymentInfo: data?.payment_info ?? "" };
  },
);

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** A download link for a file the caller may get: its owner, an admin, anyone for a free approved file, or a buyer whose receipt was approved. */
export const getDownloadUrl = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ fileId: z.string().max(64) }).parse(d))
  .handler(async ({ data, context }): Promise<{ url: string | null }> => {
    if (!UUID.test(data.fileId)) return { url: null };
    const { supabase, userId } = context;

    const { data: file } = await supabase
      .from("files")
      .select("id,owner_id,price_toman,status,storage_path,file_name")
      .eq("id", data.fileId)
      .maybeSingle();
    if (!file) return { url: null };

    let allowed = file.owner_id === userId;
    if (!allowed) {
      const { data: isAdmin } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
      allowed = isAdmin === true;
    }
    if (!allowed && file.status === "approved") {
      if (file.price_toman <= 0) {
        allowed = true;
      } else {
        const { data: bought } = await supabase
          .from("purchases")
          .select("id")
          .eq("file_id", file.id)
          .eq("buyer_id", userId)
          .eq("status", "approved")
          .limit(1);
        allowed = (bought ?? []).length > 0;
      }
    }
    if (!allowed) return { url: null };

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: signed, error } = await supabaseAdmin.storage
      .from("uploads")
      .createSignedUrl(file.storage_path, 120, { download: file.file_name });
    if (error || !signed) {
      console.error("signed url failed", error?.message);
      return { url: null };
    }
    const publicBase = (import.meta.env["VITE_SUPABASE_URL"] as string | undefined)?.replace(/\/+$/, "");
    if (!publicBase) return { url: signed.signedUrl };
    const u = new URL(signed.signedUrl);
    return { url: `${publicBase}${u.pathname}${u.search}` };
  });
