import { checkBotId } from "botid/server";
import { site } from "@/data/site";
import {
  contactEmail,
  contactError,
  contactFields,
  emptyContact,
  type ContactValues,
} from "@/lib/contact";

/* Emails the footer's contact form to Haneen through Resend.
   Needs RESEND_API_KEY in the Vercel project's environment variables. Until a
   domain is verified in Resend, its onboarding@resend.dev sender only
   delivers to the Resend account's own address, so sign up with site.email.
   CONTACT_FROM and CONTACT_TO override the sender and the inbox. */
export async function POST(request: Request) {
  const { isBot } = await checkBotId();
  if (isBot) return Response.json({ error: "blocked" }, { status: 403 });

  const body: unknown = await request.json().catch(() => null);
  if (!body || typeof body !== "object")
    return Response.json({ error: "invalid" }, { status: 400 });

  const values: ContactValues = { ...emptyContact };
  for (const field of contactFields) {
    const value = (body as Record<string, unknown>)[field];
    if (typeof value === "string") values[field] = value.trim();
  }
  if (contactFields.some((field) => contactError(field, values)))
    return Response.json({ error: "invalid" }, { status: 400 });

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.error("Contact form: RESEND_API_KEY is not set, nothing was sent.");
    return Response.json({ error: "not-configured" }, { status: 503 });
  }

  try {
    const sent = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM || "Portfolio <onboarding@resend.dev>",
        to: process.env.CONTACT_TO || site.email,
        reply_to: values.email,
        ...contactEmail(values),
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!sent.ok) {
      console.error("Contact form: Resend said", sent.status, await sent.text());
      return Response.json({ error: "not-sent" }, { status: 502 });
    }
  } catch (error) {
    console.error("Contact form: could not reach Resend", error);
    return Response.json({ error: "not-sent" }, { status: 502 });
  }
  return Response.json({ ok: true });
}
