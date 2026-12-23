import { NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import {
  CONTACT_FROM,
  CONTACT_TO,
  TURNSTILE_TEST_SECRET,
  validateContact,
  type ContactPayload,
} from "@/lib/contact";

type SendEmailBinding = {
  send(message: {
    to: string;
    from: string | { email: string; name: string };
    replyTo?: string | { email: string; name: string };
    subject: string;
    text: string;
  }): Promise<{ messageId: string }>;
};

type ContactEnv = {
  CONTACT_EMAIL?: SendEmailBinding;
  TURNSTILE_SECRET_KEY?: string;
};

const isDev = process.env.NODE_ENV !== "production";

// Header-safe single line.
const oneLine = (value: string) => value.replace(/[\r\n\t]+/g, " ").trim();

async function getEnv(): Promise<ContactEnv> {
  try {
    const { env } = await getCloudflareContext({ async: true });
    return env as unknown as ContactEnv;
  } catch {
    return {};
  }
}

async function verifyTurnstile(token: string, secret: string, ip: string | null) {
  const body = new FormData();
  body.append("secret", secret);
  body.append("response", token);
  if (ip) body.append("remoteip", ip);
  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body,
  });
  if (!res.ok) return false;
  const result = (await res.json()) as { success?: boolean };
  return result.success === true;
}

export async function POST(request: Request) {
  let input: Partial<ContactPayload>;
  try {
    input = (await request.json()) as Partial<ContactPayload>;
  } catch {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  // Bots that fill the hidden field get a fake success.
  if (input.website) return NextResponse.json({ ok: true });

  const invalidField = validateContact(input);
  if (invalidField) {
    return NextResponse.json({ error: "invalid", field: invalidField }, { status: 400 });
  }

  const env = await getEnv();
  const secret = env.TURNSTILE_SECRET_KEY || process.env.TURNSTILE_SECRET_KEY ||
    (isDev ? TURNSTILE_TEST_SECRET : "");
  if (!secret || (!env.CONTACT_EMAIL && !isDev)) {
    console.error("Contact form is not configured (Turnstile secret or email binding missing)");
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }

  const ip = request.headers.get("CF-Connecting-IP");
  const humanOk = await verifyTurnstile(String(input.token || ""), secret, ip).catch(() => false);
  if (!humanOk) return NextResponse.json({ error: "captcha" }, { status: 400 });

  const name = oneLine(String(input.name));
  const email = oneLine(String(input.email));
  const message = String(input.message).trim();
  const lang = input.lang === "ja" ? "ja" : "en";
  const sentAt = new Date().toISOString();

  const text = [
    `Name: ${name}`,
    `Email: ${email}`,
    `Language: ${lang}`,
    `Sent at: ${sentAt}`,
    `User agent: ${oneLine(request.headers.get("user-agent") || "-")}`,
    "",
    message,
  ].join("\n");

  if (!env.CONTACT_EMAIL) {
    // Local development without the Cloudflare binding: log instead of sending.
    console.log(`[contact form, dev] would send to ${CONTACT_TO}:\n${text}`);
    return NextResponse.json({ ok: true, dev: true });
  }

  try {
    await env.CONTACT_EMAIL.send({
      to: CONTACT_TO,
      from: { email: CONTACT_FROM, name: "Drum Score Lab Contact" },
      replyTo: { email, name: name || email },
      subject: `[Drum Score Lab] お問い合わせ: ${name}`.slice(0, 200),
      text,
    });
  } catch (error) {
    console.error("Contact email failed", error);
    return NextResponse.json({ error: "send" }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
