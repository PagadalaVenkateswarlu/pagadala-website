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
  phone: string | null;
  company: string | null;
  business_stage: "individual" | "student" | "startup" | "small_business" | "established_company" | "other" | null;
  service_interest: "project_explanation" | "full_stack_development" | "healthcare_software" | "ai_data" | "collaboration" | "other";
  selected_project: string;
  message: string;
  status: "pending" | "answered";
  created_at: string;
};

export type ContactProfile = {
  id: boolean;
  full_name: string;
  headline: string;
  email: string | null;
  phone: string | null;
  linkedin_url: string | null;
  response_time: string;
  updated_at: string;
};
