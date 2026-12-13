import type { Metadata } from "next";
import Link from "next/link";
import { LegalPageShell } from "@/components/legal-page-shell";

export const metadata: Metadata = {
  title: "Privacy Policy — Pagadala's",
  description: "How Pagadala's handles contact inquiries and website data.",
};

export default function PrivacyPage() {
  return (
    <LegalPageShell eyebrow="Legal" title="Privacy Policy" updated="December 13, 2026">
      <p>This policy explains how Venkat Pagadala (“I”, “me”) handles information when you visit Pagadala&apos;s or use its contact form.</p>

      <h2>Information you provide</h2>
      <p>If you send a project inquiry, the site collects your name, email address, selected project or service, and project requirements. You may also provide a phone number, company name, or business stage. Please do not include passwords, payment details, sensitive personal information, or health information.</p>
      <p>Contact details that the portfolio administrator chooses to publish, such as a public email address, phone number, and LinkedIn profile, are displayed in the public Contact Venkat section.</p>

      <h2>How information is used</h2>
      <p>Your inquiry is used to understand and respond to your question. Inquiry records are stored in Supabase and are visible only to the authorized portfolio administrator. The application applies input validation and a limit of five inquiries per email address per hour.</p>
      <p>If email notifications are configured, the inquiry content and reply address are sent through Resend so I can be notified and respond. If email notifications are not configured, the inquiry remains in the admin inbox.</p>

      <h2>Service providers and public content</h2>
      <p>The site uses Supabase for its database, authentication, and public document storage. It fetches public repository information from the GitHub REST API and caches that feed on the server. If deployed on Vercel, Vercel processes hosting requests. These providers process data as needed to provide their services and under their own privacy terms.</p>
      <ul>
        <li><a href="https://supabase.com/privacy" target="_blank" rel="noopener noreferrer">Supabase Privacy Policy</a></li>
        <li><a href="https://resend.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer">Resend Privacy Policy</a></li>
        <li><a href="https://vercel.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer">Vercel Privacy Policy</a></li>
        <li><a href="https://docs.github.com/site-policy/privacy-policies/github-privacy-statement" target="_blank" rel="noopener noreferrer">GitHub Privacy Statement</a></li>
      </ul>
      <p>Documents published in the vault are intentionally public. Do not upload or send information that should remain confidential through a public document or inquiry.</p>

      <h2>Cookies, logs, and security</h2>
      <p>The public portfolio does not intentionally use advertising or analytics trackers. A first-party cookie stores your light/dark appearance preference. Supabase authentication cookies are used for the protected admin area. Hosting and security providers may process technical request information, such as IP addresses and browser details, in their server logs. The site uses HTTPS in production and applies security headers, but no internet transmission or storage method can be guaranteed completely secure.</p>

      <h2>Retention and your choices</h2>
      <p>Inquiry information is kept in the portfolio database while it is needed to manage and respond to requests. You may request access, correction, or deletion where applicable using the <Link href="/#contact">contact form</Link>. I will review and handle the request, subject to legal or operational requirements.</p>

      <h2>Children and changes</h2>
      <p>This portfolio is intended for a general audience and is not directed to children. This policy may be updated as the site or its providers change; the date above identifies the latest revision.</p>

      <h2>Contact</h2>
      <p>For privacy questions or requests, use the <Link href="/#contact">contact form on the portfolio</Link>.</p>
    </LegalPageShell>
  );
}
