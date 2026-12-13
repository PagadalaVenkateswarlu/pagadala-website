import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { inquirySchema } from "@/lib/schemas";
import { getSupabaseConfig } from "@/lib/supabase/config";

export async function POST(request: Request) {
  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return Response.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }
  const parsed = inquirySchema.safeParse(input);
  if (!parsed.success) {
    return Response.json({ error: "Please check your contact details and message." }, { status: 400 });
  }

  const { url, key } = getSupabaseConfig();
  if (!url || !key) {
    return Response.json({
      code: "CONTACT_NOT_CONFIGURED",
      error: "The contact service is temporarily unavailable. No inquiry was saved.",
    }, { status: 503 });
  }
  const supabase = createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const inquiryId = randomUUID();
  const { error } = await supabase.from("contact_inquiries").insert({
    id: inquiryId,
    ...parsed.data,
  });
  if (error) {
    console.error("Unable to save contact inquiry:", error?.message);
    return Response.json({ error: "Your inquiry could not be saved. Please try again later." }, { status: 503 });
  }

  let notificationWarning: string | null = null;
  const resendKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  const from = process.env.CONTACT_FROM_EMAIL;
  if (!resendKey || !to || !from) {
    notificationWarning = "Email alerts are not configured; the inquiry is available in the admin inbox.";
  } else {
    try {
      const emailResponse = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        signal: AbortSignal.timeout(8000),
        body: JSON.stringify({
          from,
          to: [to],
          subject: `Portfolio inquiry from ${parsed.data.name}`,
          text: [
            `Name: ${parsed.data.name}`,
            `Email: ${parsed.data.email}`,
            `Phone: ${parsed.data.phone ?? "Not provided"}`,
            `Company: ${parsed.data.company ?? "Not provided"}`,
            `Business stage: ${parsed.data.business_stage ?? "Not provided"}`,
            `Service interest: ${parsed.data.service_interest}`,
            `Project: ${parsed.data.selected_project}`,
            "",
            parsed.data.message,
          ].join("\n"),
        }),
      });
      if (!emailResponse.ok) notificationWarning = "The inquiry was saved, but the email alert could not be delivered.";
    } catch {
      notificationWarning = "The inquiry was saved, but the email alert could not be delivered.";
    }
  }

  return Response.json({
    ok: true,
    reference: inquiryId.slice(0, 8).toUpperCase(),
    notificationWarning,
  }, { status: 201 });
}
