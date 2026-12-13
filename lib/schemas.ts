import { z } from "zod";

const safeUrl = z.string().url().refine((value) => {
  return /^https?:\/\//i.test(value);
}, "URL must use HTTP or HTTPS.");
const linkedinUrl = safeUrl.refine(
  (value) => /^https?:\/\/(?:www\.)?linkedin\.com\//i.test(value),
  "Enter a LinkedIn profile URL.",
);

export const inquirySchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().max(40).refine((value) => value.replace(/\D/g, "").length >= 7).nullable(),
  company: z.string().trim().max(120).nullable(),
  business_stage: z.enum(["individual", "student", "startup", "small_business", "established_company", "other"]).nullable(),
  service_interest: z.enum(["project_explanation", "full_stack_development", "healthcare_software", "ai_data", "collaboration", "other"]),
  selected_project: z.string().trim().min(1).max(120),
  message: z.string().trim().min(10).max(5000),
});

export const passwordRecoverySchema = z.object({
  email: z.string().trim().email().max(254),
});

export const passwordResetSchema = z.object({
  password: z.string().min(8, "Use at least 8 characters.").max(128, "Password must be 128 characters or fewer."),
  confirmPassword: z.string(),
}).refine((value) => value.password === value.confirmPassword, {
  path: ["confirmPassword"],
  message: "Passwords do not match.",
});

export const contactProfileSchema = z.object({
  full_name: z.string().trim().min(2).max(100),
  headline: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(254).nullable(),
  phone: z.string().trim().max(40).refine((value) => value.replace(/\D/g, "").length >= 7).nullable(),
  linkedin_url: linkedinUrl.nullable(),
  response_time: z.string().trim().min(2).max(160),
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
