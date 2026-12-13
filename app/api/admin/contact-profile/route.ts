import { getAdminClient, jsonError } from "@/lib/admin";
import { contactProfileSchema } from "@/lib/schemas";

export async function PUT(request: Request) {
  const { supabase, user, isAdmin } = await getAdminClient();
  if (!user) return jsonError("Authentication required.", 401);
  if (!isAdmin) return jsonError("Admin access required.", 403);

  const body: unknown = await request.json().catch(() => null);
  const parsed = contactProfileSchema.safeParse(body);
  if (!parsed.success) return jsonError("Contact profile details are invalid.", 400);

  const { data, error } = await supabase
    .from("contact_profile")
    .upsert({ id: true, ...parsed.data, updated_at: new Date().toISOString() }, { onConflict: "id" })
    .select("*")
    .single();
  if (error) return jsonError("Contact profile could not be saved.", 500);
  return Response.json(data);
}
