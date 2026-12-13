export type GithubRepository = {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  stargazers_count: number;
  language: string | null;
  fork: boolean;
  default_branch: string;
  overview_points: [string, string, string, string, string];
  readme_url: string | null;
};

type GithubRepositorySource = Omit<GithubRepository, "overview_points" | "readme_url">;

type GithubReadme = {
  content: string;
  encoding: string;
  html_url: string;
};

type RepositoryOverview = [string, string, string, string, string];

const repositoryOverviewPoints: Record<string, RepositoryOverview> = {
  "medicine-application": [
    "Customers can search participating pharmacies, check listed medicine availability, and request medicines or sourcing help.",
    "The Health Hub supports personal medicine tracking, reminder logs, caregiver coordination, and an emergency medical card.",
    "Pharmacy teams can manage customer orders, inventory, sourcing requests, and follow-up workflows.",
    "The product includes adherence messaging, consent controls, and protected handling for some sensitive customer details.",
    "Safety, lab, insurance, and delivery helpers include experimental previews; they do not provide clinical or regulatory approval.",
  ],
  "medical-application": [
    "Helps customers find participating pharmacies nearby and view listed medicine availability.",
    "Lets customers send sourcing requests when a medicine is not available locally and follow the pharmacy response.",
    "Gives pharmacy teams workflows for managing listings, stock, customer requests, and manually prepared bills.",
    "Includes an optional private medicine cabinet with expiry checks, photo-assisted entry, and safety notices.",
    "Supports consent and privacy workflows; medicine guidance still requires review by a qualified pharmacy professional.",
  ],
  "python-interview_prep": [
    "Explains how to read query execution plans to understand the steps a database chooses for a query.",
    "Shows how plans reveal scans, index use, joins, sorting, and possible performance bottlenecks.",
    "Describes why databases read and process data in pages and how that affects query performance.",
    "Clarifies Python concepts such as truthiness, iterators, and generators with examples.",
    "Collects short, practical explanations intended to support programming and database interview preparation.",
  ],
  "react-landing-page": [
    "The repository is titled for a landing-page project.",
    "It currently has no published README or project description.",
    "No source files are available to verify its features.",
    "Its intended audience and behavior are not documented.",
    "Add project files and a README to provide a reliable feature overview.",
  ],
  "React-application": [
    "Presents an agent directory and table in a single console view.",
    "Lets users filter the agent list while KPI tiles reflect the current selection.",
    "Includes an insights panel and a drawer for viewing an individual agent.",
    "Provides a Copilot-style assistant panel alongside the agent console.",
    "The README describes mock data and a stub login; live data, sign-in, and access controls remain production work.",
  ],
  "UI-landing-page": [
    "Provides an agents console for browsing a registry and opening individual agent details.",
    "Uses agent cards and a detail panel to make directory information easier to scan.",
    "Includes pinning, mock agent data, and an API connection path for live records.",
    "Provides signed-out and no-access screens, plus an idle-session experience.",
    "The README says authentication and backend enforcement still need to be connected before production use.",
  ],
  Cognizant_Offline_Assessment: [
    "Provides an event slot booking flow for people choosing an available time.",
    "Records booking requests so organizers can review them.",
    "Includes an administrative interface for managing the booking process.",
    "Connects attendee-facing booking steps with organizer-side operations.",
    "Focuses on simplifying event scheduling and keeping slot reservations organized.",
  ],
};

function fallbackOverviewPoints(
  repository: GithubRepositorySource,
  markdown: string,
): RepositoryOverview {
  const lines = markdown
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/~~~[\s\S]*?~~~/g, " ")
    .replace(/!\[[^\]]*]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]*>/g, " ")
    .split(/\r?\n/)
    .map((line) => line
      .replace(/^\s{0,3}#{1,6}\s*/, "")
      .replace(/^\s*[-*+]\s+/, "")
      .replace(/[`*_~]/g, "")
      .replace(/\s+/g, " ")
      .trim())
    .filter((line) => line.length >= 50
      && !/^[-|:\s]+$/.test(line)
      && !/^(?:local development|set it to false|before production|run |install |tech stack|technologies|built with)/i.test(line))
    .slice(0, 5);
  const points = [...new Set([repository.description?.trim(), ...lines].filter((line): line is string => Boolean(line)))];
  const padding = [
    "The README does not document additional project features yet.",
    "See the repository for its current source and project status.",
    "Add more project details to the README as the project evolves.",
    "Open the repository page for the full project history.",
  ];
  return [
    points[0] ?? "A project overview has not been published yet.",
    points[1] ?? padding[0],
    points[2] ?? padding[1],
    points[3] ?? padding[2],
    points[4] ?? padding[3],
  ];
}

async function addRepositoryOverview(repository: GithubRepositorySource): Promise<GithubRepository> {
  const curatedPoints = repositoryOverviewPoints[repository.name];
  if (curatedPoints) {
    return {
      ...repository,
      overview_points: curatedPoints,
      readme_url: repository.name === "react-landing-page"
        ? null
        : `${repository.html_url}/blob/${repository.default_branch}/README.md`,
    };
  }

  const repoPath = repository.full_name.split("/").map(encodeURIComponent).join("/");
  try {
    const response = await fetch(`https://api.github.com/repos/${repoPath}/readme`, {
      headers: { Accept: "application/vnd.github+json" },
      signal: AbortSignal.timeout(8000),
      next: { revalidate: 3600 },
    });
    if (response.status === 404) {
      return {
        ...repository,
        overview_points: repositoryOverviewPoints[repository.name]
          ?? fallbackOverviewPoints(repository, ""),
        readme_url: null,
      };
    }
    if (!response.ok) {
      return {
        ...repository,
        overview_points: repositoryOverviewPoints[repository.name]
          ?? fallbackOverviewPoints(repository, ""),
        readme_url: null,
      };
    }

    const readme = await response.json() as GithubReadme;
    const markdown = readme.encoding === "base64"
      ? Buffer.from(readme.content, "base64").toString("utf8")
      : readme.content;
    const overviewPoints = repositoryOverviewPoints[repository.name]
      ?? fallbackOverviewPoints(repository, markdown);
    return {
      ...repository,
      overview_points: overviewPoints,
      readme_url: readme.html_url || null,
    };
  } catch {
    return {
      ...repository,
      overview_points: repositoryOverviewPoints[repository.name]
        ?? fallbackOverviewPoints(repository, ""),
      readme_url: null,
    };
  }
}

export async function getGithubRepositories(): Promise<{
  repositories: GithubRepository[];
  error: string | null;
}> {
  const username = process.env.GITHUB_USERNAME ?? "PagadalaVenkateswarlu";
  try {
    const repositories: GithubRepositorySource[] = [];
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
      repositories.push(...((await response.json()) as GithubRepositorySource[]));
      hasNextPage = /<[^>]+>;\s*rel="next"/.test(response.headers.get("link") ?? "");
      page += 1;
    }
    const withOverviews: GithubRepository[] = [];
    for (let index = 0; index < repositories.length; index += 5) {
      const batch = repositories.slice(index, index + 5);
      withOverviews.push(...await Promise.all(batch.map(addRepositoryOverview)));
    }
    return { repositories: withOverviews, error: null };
  } catch {
    return {
      repositories: [],
      error: "The live GitHub feed is temporarily unavailable.",
    };
  }
}
