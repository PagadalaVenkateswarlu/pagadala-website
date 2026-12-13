import { getAdminClient, jsonError } from "@/lib/admin";
import { projectSchema } from "@/lib/schemas";

export async function POST(request: Request) {
  const { supabase, user, isAdmin } = await getAdminClient();
  if (!user) return jsonError("Authentication required.", 401);
  if (!isAdmin) return jsonError("Admin access required.", 403);
  const body: unknown = await request.json().catch(() => null);
  const parsed = projectSchema.safeParse(body);
  if (!parsed.success) return jsonError("Project details are invalid.", 400);
  const { data, error } = await supabase.from("projects").insert(parsed.data).select().single();
  if (error) return jsonError(error.message, 400);
  return Response.json(data, { status: 201 });
}
