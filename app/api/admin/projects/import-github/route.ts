import { getAdminClient, jsonError } from "@/lib/admin";
import { getGithubRepositories } from "@/lib/github";
import { projectSchema } from "@/lib/schemas";
import type { Project } from "@/lib/types";

function toSlug(value: string, fallbackId: number) {
  const slug = value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 120);
  return slug || `github-repo-${fallbackId}`;
}

function normalizeRepositoryUrl(value: string) {
  return value.toLowerCase().replace(/\/+$/, "");
}

export async function POST() {
  const { supabase, user, isAdmin } = await getAdminClient();
  if (!user) return jsonError("Authentication required.", 401);
  if (!isAdmin) return jsonError("Admin access required.", 403);

  const githubResult = await getGithubRepositories();
  if (githubResult.error) return jsonError(githubResult.error, 502);

  const { data: existingProjects, error: existingError } = await supabase
    .from("projects")
    .select("slug, github_url");
  if (existingError) return jsonError(existingError.message, 500);

  const existingSlugs = new Set((existingProjects ?? []).map((project) => project.slug));
  const existingRepositoryUrls = new Set(
    (existingProjects ?? [])
      .map((project) => project.github_url)
      .filter((url): url is string => Boolean(url))
      .map(normalizeRepositoryUrl),
  );
  const drafts: Omit<Project, "id" | "created_at">[] = [];
  const skippedNames: string[] = [];

  for (const repository of githubResult.repositories) {
    const repositoryUrl = normalizeRepositoryUrl(repository.html_url);
    const slug = toSlug(repository.name, repository.id);
    if (existingRepositoryUrls.has(repositoryUrl) || existingSlugs.has(slug)) {
      skippedNames.push(repository.name);
      continue;
    }

    const summary = repository.description?.trim().slice(0, 500)
      || `${repository.name} is a public GitHub repository. Review and add a summary before featuring it.`;
    const explanation = [
      "Imported from GitHub as an unpublished draft. Review these points and add a fuller project explanation before featuring it.",
      "",
      ...repository.overview_points.map((point, index) => `${index + 1}. ${point.slice(0, 500)}`),
    ].join("\n").slice(0, 10_000);
    const parsed = projectSchema.safeParse({
      title: repository.name,
      slug,
      summary,
      explanation,
      architecture: [],
      tech_stack: [],
      github_url: repository.html_url,
      featured: false,
    });
    if (!parsed.success) {
      return jsonError(`GitHub repository "${repository.name}" did not pass project validation.`, 422);
    }

    drafts.push(parsed.data);
    existingSlugs.add(slug);
    existingRepositoryUrls.add(repositoryUrl);
  }

  if (drafts.length === 0) {
    return Response.json({
      projects: [],
      skippedCount: skippedNames.length,
      skippedNames: skippedNames.slice(0, 5),
    });
  }

  const { data, error } = await supabase.from("projects").insert(drafts).select("*");
  if (error) return jsonError(error.message, 500);

  return Response.json({
    projects: (data ?? []) as Project[],
    skippedCount: skippedNames.length,
    skippedNames: skippedNames.slice(0, 5),
  });
}
