export type GithubRepository = {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  stargazers_count: number;
  language: string | null;
  fork: boolean;
};

export async function getGithubRepositories(): Promise<{
  repositories: GithubRepository[];
  error: string | null;
}> {
  const username = process.env.GITHUB_USERNAME ?? "PagadalaVenkateswarlu";
  try {
    const repositories: GithubRepository[] = [];
    let page = 1;
    let hasNextPage = true;
    while (hasNextPage) {
      const response = await fetch(
        `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=100&page=${page}`,
        {
          headers: { Accept: "application/vnd.github+json" },
          signal: AbortSignal.timeout(8000),
          next: { revalidate: 3600 },
        },
      );
      if (!response.ok) {
        return { repositories: [], error: `GitHub returned status ${response.status}.` };
      }
      repositories.push(...((await response.json()) as GithubRepository[]));
      hasNextPage = /<[^>]+>;\s*rel="next"/.test(response.headers.get("link") ?? "");
      page += 1;
    }
    return { repositories, error: null };
  } catch {
    return {
      repositories: [],
      error: "The live GitHub feed is temporarily unavailable.",
    };
  }
}
