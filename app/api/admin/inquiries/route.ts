import { getAdminClient, jsonError } from "@/lib/admin";

export async function GET() {
  const { supabase, user } = await getAdminClient();
  if (!user) return jsonError("Admin access required.", 401);
  const { data, error } = await supabase
    .from("contact_inquiries")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) return jsonError(error.message, 500);
  return Response.json(data);
}
