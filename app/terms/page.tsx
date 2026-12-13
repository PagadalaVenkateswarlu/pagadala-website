import type { Metadata } from "next";
import { LegalPageShell } from "@/components/legal-page-shell";

export const metadata: Metadata = {
  title: "Terms of Use — Pagadala's",
  description: "Terms for using Pagadala's portfolio and document vault.",
};

export default function TermsPage() {
  return (
    <LegalPageShell eyebrow="Legal" title="Terms of Use" updated="December 13, 2026">
      <p>By using Pagadala&apos;s, you agree to these terms. If you do not agree, please do not use the site.</p>

      <h2>Portfolio content and rights</h2>
      <p>Unless a page or item says otherwise, the site, its source code, writing, project explanations, designs, and documents are owned by Venkat Pagadala and are protected by applicable intellectual-property laws. All rights are reserved. No license or permission to copy, modify, publish, or commercially use these materials is granted by viewing or downloading them. Third-party components and materials remain subject to their own licenses.</p>

      <h2>Acceptable use</h2>
      <p>You may browse the public site and submit genuine questions through the contact form. Do not attempt to disrupt, probe, bypass access controls, upload harmful files, or use the site in violation of applicable law. Admin features are restricted to the authorized administrator.</p>

      <h2>Informational content</h2>
      <p>Project descriptions and documents are provided for general technical and educational information. References to healthcare or medicine are not medical advice, diagnosis, or treatment guidance. Do not rely on this portfolio for medical decisions.</p>

      <h2>External services and availability</h2>
      <p>The site may link to GitHub, Supabase-hosted documents, and other third-party services. Those services have their own terms and privacy practices. The site and its content are provided on an “as available” basis; features, documents, and external links may change or become unavailable.</p>

      <h2>Limitation</h2>
      <p>To the extent permitted by applicable law, Venkat Pagadala is not responsible for indirect or consequential loss resulting from use of this informational portfolio or reliance on its content. Nothing in these terms excludes rights or liability that cannot legally be excluded.</p>

      <h2>Changes and contact</h2>
      <p>These terms may be updated as the site changes. The date above identifies the latest revision. Questions about these terms may be sent to <a href="mailto:Pagadalavenkateswarareddy97@gmail.com">Pagadalavenkateswarareddy97@gmail.com</a>.</p>
    </LegalPageShell>
  );
}
