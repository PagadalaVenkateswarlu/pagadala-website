import { redirect } from "next/navigation";
import { getAuthenticatedClient, isPortfolioAdmin } from "@/lib/admin";
import { AdminDashboard } from "@/components/admin/dashboard";
import type { ContactProfile, Inquiry, Project, RoadmapProject, VaultDocument } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const { supabase, user } = await getAuthenticatedClient();
  if (!user) redirect("/admin/login");
  const [projects, roadmap, documents, inquiries, contactProfile] = await Promise.all([
    supabase.from("projects").select("*").order("created_at", { ascending: false }),
    supabase.from("upcoming_projects").select("*").order("created_at", { ascending: false }),
    supabase.from("documents").select("*").order("created_at", { ascending: false }),
    supabase.from("contact_inquiries").select("*").order("created_at", { ascending: false }),
    supabase.from("contact_profile").select("*").eq("id", true).maybeSingle(),
  ]);
  const errors = [projects.error, roadmap.error, documents.error, inquiries.error, contactProfile.error].filter(Boolean);
  if (errors.length) throw new Error(`Dashboard data could not be loaded: ${errors.map((error) => error?.message).join("; ")}`);
  return (
    <AdminDashboard
      initialProjects={(projects.data ?? []) as Project[]}
      initialRoadmap={(roadmap.data ?? []) as RoadmapProject[]}
      initialDocuments={(documents.data ?? []) as VaultDocument[]}
      initialInquiries={(inquiries.data ?? []) as Inquiry[]}
      initialContactProfile={(contactProfile.data as ContactProfile | null) ?? null}
      email={user.email ?? ""}
      isAdmin={isPortfolioAdmin(user)}
    />
  );
}
