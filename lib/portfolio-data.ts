import type { ContactProfile, Project, RoadmapProject, VaultDocument } from "@/lib/types";
import { getPublicSupabase } from "@/lib/supabase/public";

export type PortfolioData<T> = { rows: T[]; error: string | null };

export async function getContactProfile(): Promise<{ profile: ContactProfile | null; error: string | null }> {
  const supabase = getPublicSupabase();
  if (!supabase) return { profile: null, error: null };
  const { data, error } = await supabase
    .from("contact_profile")
    .select("*")
    .eq("id", true)
    .maybeSingle();
  return {
    profile: (data as ContactProfile | null) ?? null,
    error: error ? "Direct contact details could not be loaded." : null,
  };
}

export async function getProjectBySlug(
  slug: string,
): Promise<{ project: Project | null; error: string | null }> {
  const supabase = getPublicSupabase();
  if (!supabase) {
    return { project: null, error: "Connect Supabase to publish project information." };
  }
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("slug", slug)
    .eq("featured", true)
    .maybeSingle();
  return {
    project: (data as Project | null) ?? null,
    error: error ? "This project could not be loaded from Supabase." : null,
  };
}

export async function getProjects(): Promise<PortfolioData<Project>> {
  const supabase = getPublicSupabase();
  if (!supabase) {
    return { rows: [], error: "Connect Supabase to publish project information." };
  }
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("featured", true)
    .order("created_at", { ascending: false });
  return {
    rows: (data ?? []) as Project[],
    error: error ? "Featured projects could not be loaded from Supabase." : null,
  };
}

export async function getRoadmap(): Promise<PortfolioData<RoadmapProject>> {
  const supabase = getPublicSupabase();
  if (!supabase) {
    return { rows: [], error: "Connect Supabase to publish the project roadmap." };
  }
  const { data, error } = await supabase
    .from("upcoming_projects")
    .select("*")
    .neq("status", "completed")
    .order("created_at", { ascending: false });
  return {
    rows: (data ?? []) as RoadmapProject[],
    error: error ? "The roadmap could not be loaded from Supabase." : null,
  };
}

export async function getDocuments(): Promise<PortfolioData<VaultDocument>> {
  const supabase = getPublicSupabase();
  if (!supabase) {
    return { rows: [], error: "Connect Supabase to publish documents." };
  }
  const { data, error } = await supabase
    .from("documents")
    .select("*")
    .eq("published", true)
    .order("created_at", { ascending: false });
  return {
    rows: (data ?? []) as VaultDocument[],
    error: error ? "Documents could not be loaded from Supabase." : null,
  };
}
