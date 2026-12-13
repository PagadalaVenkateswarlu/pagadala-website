import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function getAdminClient() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user) return { supabase, user: null };
  const adminEmail = process.env.ADMIN_EMAIL?.toLowerCase();
  if (
    !adminEmail ||
    user.email?.toLowerCase() !== adminEmail ||
    user.app_metadata.role !== "admin"
  ) {
    return { supabase, user: null };
  }
  return { supabase, user };
}

export function jsonError(message: string, status: number) {
  return Response.json({ error: message }, { status });
}
