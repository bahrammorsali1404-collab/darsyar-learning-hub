import { queryOptions } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";

export type AuthUser = { id: string; email: string; displayName: string; isAdmin: boolean };

function fail(message: string): never {
  throw new Error(message);
}

export const authQuery = queryOptions({
  queryKey: ["auth-user"],
  staleTime: 5 * 60 * 1000,
  queryFn: async (): Promise<AuthUser | null> => {
    const { data } = await supabase.auth.getUser();
    const user = data.user;
    if (!user) return null;
    const [role, profile] = await Promise.all([
      supabase.rpc("has_role", { _user_id: user.id, _role: "admin" }),
      supabase.from("profiles").select("display_name").eq("id", user.id).maybeSingle(),
    ]);
    return {
      id: user.id,
      email: user.email ?? "",
      displayName: profile.data?.display_name || user.email || "کاربر",
      isAdmin: role.data === true,
    };
  },
});

export const settingsQuery = queryOptions({
  queryKey: ["settings"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("site_settings")
      .select("seller_share_percent,payment_info")
      .limit(1)
      .maybeSingle();
    if (error) fail(error.message);
    return { sellerSharePercent: data?.seller_share_percent ?? 0, paymentInfo: data?.payment_info ?? "" };
  },
});

export const myFilesQuery = (userId: string) =>
  queryOptions({
    queryKey: ["my-files", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("files")
        .select("id,title,grade_id,lesson,kind,price_toman,status,review_note,storage_path,created_at")
        .eq("owner_id", userId)
        .order("created_at", { ascending: false })
        .limit(200);
      if (error) fail(error.message);
      return data ?? [];
    },
  });

export const myPurchasesQuery = (userId: string) =>
  queryOptions({
    queryKey: ["my-purchases", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("purchases")
        .select("id,file_id,amount_toman,status,review_note,created_at,files(title)")
        .eq("buyer_id", userId)
        .order("created_at", { ascending: false })
        .limit(200);
      if (error) fail(error.message);
      return data ?? [];
    },
  });

export const myEarningsQuery = (userId: string) =>
  queryOptions({
    queryKey: ["my-earnings", userId],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("my_earnings");
      if (error) fail(error.message);
      const row = data?.[0];
      return { total: Number(row?.total ?? 0), sales: Number(row?.sales ?? 0) };
    },
  });

export const adminFilesQuery = queryOptions({
  queryKey: ["admin", "files"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("files")
      .select("id,title,description,grade_id,lesson,kind,price_toman,file_size,created_at,profiles(display_name)")
      .eq("status", "pending")
      .order("created_at", { ascending: true })
      .limit(100);
    if (error) fail(error.message);
    return data ?? [];
  },
});

export const adminPurchasesQuery = queryOptions({
  queryKey: ["admin", "purchases"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("purchases")
      .select(
        "id,amount_toman,paid_amount_toman,paid_on,seller_share_percent,seller_amount_toman,tracking_code,receipt_path,created_at,files(title),profiles(display_name)",
      )
      .eq("status", "pending")
      .order("created_at", { ascending: true })
      .limit(100);
    if (error) fail(error.message);
    return data ?? [];
  },
});

export const adminUsersQuery = queryOptions({
  queryKey: ["admin", "users"],
  queryFn: async () => {
    const [profiles, roles, total] = await Promise.all([
      supabase.from("profiles").select("id,display_name,created_at").order("created_at", { ascending: false }).limit(200),
      supabase.from("user_roles").select("user_id").eq("role", "admin"),
      supabase.from("profiles").select("id", { count: "exact", head: true }),
    ]);
    if (profiles.error) fail(profiles.error.message);
    const admins = new Set((roles.data ?? []).map((r) => r.user_id));
    return {
      total: total.count ?? 0,
      users: (profiles.data ?? []).map((p) => ({ ...p, isAdmin: admins.has(p.id) })),
    };
  },
});
