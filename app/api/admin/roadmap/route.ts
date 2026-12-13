import { getAdminClient, jsonError } from "@/lib/admin";
import { roadmapSchema } from "@/lib/schemas";

export async function POST(request: Request) {
  const { supabase, user } = await getAdminClient();
  if (!user) return jsonError("Admin access required.", 401);
  const body: unknown = await request.json().catch(() => null);
  const parsed = roadmapSchema.safeParse(body);
  if (!parsed.success) return jsonError("Roadmap details are invalid.", 400);
  const { data, error } = await supabase.from("upcoming_projects").insert(parsed.data).select().single();
  if (error) return jsonError(error.message, 400);
  return Response.json(data, { status: 201 });
}
