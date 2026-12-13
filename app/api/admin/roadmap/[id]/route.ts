import { getAdminClient, jsonError } from "@/lib/admin";
import { roadmapSchema } from "@/lib/schemas";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: RouteContext) {
  const { id } = await params;
  const { supabase, user, isAdmin } = await getAdminClient();
  if (!user) return jsonError("Authentication required.", 401);
  if (!isAdmin) return jsonError("Admin access required.", 403);
  const body: unknown = await request.json().catch(() => null);
  const parsed = roadmapSchema.safeParse(body);
  if (!parsed.success) return jsonError("Roadmap details are invalid.", 400);
  const { data, error } = await supabase.from("upcoming_projects").update(parsed.data).eq("id", id).select().single();
  if (error) return jsonError(error.message, 400);
  return Response.json(data);
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const { id } = await params;
  const { supabase, user, isAdmin } = await getAdminClient();
  if (!user) return jsonError("Authentication required.", 401);
  if (!isAdmin) return jsonError("Admin access required.", 403);
  const { error } = await supabase.from("upcoming_projects").delete().eq("id", id);
  if (error) return jsonError(error.message, 400);
  return Response.json({ ok: true });
}
