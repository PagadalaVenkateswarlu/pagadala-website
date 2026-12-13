import type { User } from "@supabase/supabase-js";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function getAuthenticatedClient() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user) return { supabase, user: null };
  return { supabase, user };
}

export function isPortfolioAdmin(user: User) {
  return user.app_metadata.role === "admin";
}

export async function getAdminClient() {
  const { supabase, user } = await getAuthenticatedClient();
  return { supabase, user, isAdmin: Boolean(user && isPortfolioAdmin(user)) };
}

export function jsonError(message: string, status: number) {
  return Response.json({ error: message }, { status });
}
