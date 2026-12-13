import { getAdminClient, jsonError } from "@/lib/admin";
import { projectSchema } from "@/lib/schemas";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: RouteContext) {
  const { id } = await params;
  const { supabase, user, isAdmin } = await getAdminClient();
  if (!user) return jsonError("Authentication required.", 401);
  if (!isAdmin) return jsonError("Admin access required.", 403);
  const body: unknown = await request.json().catch(() => null);
  const parsed = projectSchema.safeParse(body);
  if (!parsed.success) return jsonError("Project details are invalid.", 400);
  const { data, error } = await supabase.from("projects").update(parsed.data).eq("id", id).select().single();
  if (error) return jsonError(error.message, 400);
  return Response.json(data);
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const { id } = await params;
  const { supabase, user, isAdmin } = await getAdminClient();
  if (!user) return jsonError("Authentication required.", 401);
  if (!isAdmin) return jsonError("Admin access required.", 403);
  const { error } = await supabase.from("projects").delete().eq("id", id);
  if (error) return jsonError(error.message, 400);
  return Response.json({ ok: true });
}
