import { redirect } from "next/navigation";
import { getAdminClient } from "@/lib/admin";
import { AdminDashboard } from "@/components/admin/dashboard";
import type { Inquiry, Project, RoadmapProject, VaultDocument } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const { supabase, user } = await getAdminClient();
  if (!user) redirect("/admin/login");
  const [projects, roadmap, documents, inquiries] = await Promise.all([
    supabase.from("projects").select("*").order("created_at", { ascending: false }),
    supabase.from("upcoming_projects").select("*").order("created_at", { ascending: false }),
    supabase.from("documents").select("*").order("created_at", { ascending: false }),
    supabase.from("contact_inquiries").select("*").order("created_at", { ascending: false }),
  ]);
  const errors = [projects.error, roadmap.error, documents.error, inquiries.error].filter(Boolean);
  if (errors.length) throw new Error(`Admin data could not be loaded: ${errors.map((error) => error?.message).join("; ")}`);
  return (
    <AdminDashboard
      initialProjects={(projects.data ?? []) as Project[]}
      initialRoadmap={(roadmap.data ?? []) as RoadmapProject[]}
      initialDocuments={(documents.data ?? []) as VaultDocument[]}
      initialInquiries={(inquiries.data ?? []) as Inquiry[]}
      email={user.email ?? ""}
    />
  );
}
