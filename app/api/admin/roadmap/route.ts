import { getAdminClient, jsonError } from "@/lib/admin";
import { roadmapSchema } from "@/lib/schemas";

export async function POST(request: Request) {
  const { supabase, user, isAdmin } = await getAdminClient();
  if (!user) return jsonError("Authentication required.", 401);
  if (!isAdmin) return jsonError("Admin access required.", 403);
  const body: unknown = await request.json().catch(() => null);
  const parsed = roadmapSchema.safeParse(body);
  if (!parsed.success) return jsonError("Roadmap details are invalid.", 400);
  const { data, error } = await supabase.from("upcoming_projects").insert(parsed.data).select().single();
  if (error) return jsonError(error.message, 400);
  return Response.json(data, { status: 201 });
}
