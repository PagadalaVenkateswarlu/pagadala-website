import { z } from "zod";

const safeUrl = z.string().url().refine((value) => {
  const protocol = new URL(value).protocol;
  return protocol === "https:" || protocol === "http:";
}, "URL must use HTTP or HTTPS.");

export const inquirySchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  selected_project: z.string().trim().min(1).max(120),
  message: z.string().trim().min(10).max(5000),
});

export const projectSchema = z.object({
  title: z.string().trim().min(2).max(120),
  slug: z.string().trim().min(2).max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  summary: z.string().trim().min(10).max(500),
  explanation: z.string().trim().min(20).max(10000),
  architecture: z.array(z.string().trim().min(2).max(160)).max(12),
  tech_stack: z.array(z.string().trim().min(1).max(40)).max(20),
  github_url: safeUrl.nullable(),
  featured: z.boolean(),
});

export const roadmapSchema = z.object({
  title: z.string().trim().min(2).max(120),
  summary: z.string().trim().min(10).max(1000),
  status: z.enum(["planned", "in_progress", "completed"]),
  target_quarter: z.string().trim().max(40).nullable(),
  github_url: safeUrl.nullable(),
});

export const inquiryStatusSchema = z.object({
  status: z.enum(["pending", "answered"]),
});

export const documentMetadataSchema = z.object({
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().max(500),
  file_name: z.string().trim().min(1).max(255),
  storage_path: z.string().trim().min(1).max(500),
  mime_type: z.enum(["application/pdf", "text/markdown", "text/plain"]),
  size_bytes: z.number().int().positive().max(10 * 1024 * 1024),
});
