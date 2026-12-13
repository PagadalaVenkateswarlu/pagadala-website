import { getAuthenticatedClient, jsonError } from "@/lib/admin";

export async function GET() {
  const { supabase, user } = await getAuthenticatedClient();
  if (!user) return jsonError("Authentication required.", 401);
  const { data, error } = await supabase
    .from("contact_inquiries")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) return jsonError(error.message, 500);
  return Response.json(data);
}
