export type Project = {
  id: string;
  title: string;
  slug: string;
  summary: string;
  explanation: string;
  architecture: string[];
  tech_stack: string[];
  github_url: string | null;
  featured: boolean;
  created_at: string;
};

export type RoadmapProject = {
  id: string;
  title: string;
  summary: string;
  status: "planned" | "in_progress" | "completed";
  target_quarter: string | null;
  github_url: string | null;
};

export type VaultDocument = {
  id: string;
  title: string;
  description: string;
  file_name: string;
  storage_path: string;
  mime_type: string;
  size_bytes: number;
  created_at: string;
};

export type Inquiry = {
  id: string;
  name: string;
  email: string;
  selected_project: string;
  message: string;
  status: "pending" | "answered";
  created_at: string;
};
