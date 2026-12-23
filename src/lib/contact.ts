// Shared settings for the contact form.

export const CONTACT_TO = "drumscorelabjp@gmail.com";
export const CONTACT_FROM = "noreply@drumscorelab.com";

// Cloudflare Turnstile site key (public). Local development uses
// Cloudflare's published always-pass test key.
const PRODUCTION_TURNSTILE_SITE_KEY = "0x4AAAAAAG9r26aBEAq8uysc";
export const TURNSTILE_SITE_KEY =
  process.env.NODE_ENV === "production"
    ? PRODUCTION_TURNSTILE_SITE_KEY
    : "1x00000000000000000000AA";
export const TURNSTILE_TEST_SECRET = "1x0000000000000000000000000000000AA";

export const CONTACT_LIMITS = {
  name: 100,
  email: 200,
  messageMin: 10,
  message: 5000,
} as const;

export type ContactPayload = {
  name: string;
  email: string;
  message: string;
  token: string;
  website: string; // honeypot, must stay empty
  lang: string;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type ContactError = "invalid" | "captcha" | "send" | "unavailable";

export function validateContact(input: Partial<ContactPayload>): string | null {
  const name = (input.name ?? "").trim();
  const email = (input.email ?? "").trim();
  const message = (input.message ?? "").trim();
  if (!name || name.length > CONTACT_LIMITS.name) return "name";
  if (!EMAIL_RE.test(email) || email.length > CONTACT_LIMITS.email) return "email";
  if (message.length < CONTACT_LIMITS.messageMin || message.length > CONTACT_LIMITS.message)
    return "message";
  return null;
}
