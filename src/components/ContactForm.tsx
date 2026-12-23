"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { CONTACT_LIMITS, TURNSTILE_SITE_KEY } from "@/lib/contact";

type TurnstileApi = {
  render: (
    el: HTMLElement,
    options: {
      sitekey: string;
      callback: (token: string) => void;
      "expired-callback": () => void;
      "error-callback": () => void;
      language?: string;
      theme?: "auto" | "light" | "dark";
    }
  ) => string;
  reset: (id?: string) => void;
  remove: (id?: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const SCRIPT_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

const copy = {
  en: {
    name: "Name",
    email: "Email",
    message: "Message",
    messageHint: `${CONTACT_LIMITS.messageMin}–${CONTACT_LIMITS.message} characters`,
    submit: "Send",
    sending: "Sending…",
    sent: "Thank you. Your message has been sent.",
    sendAnother: "Send another message",
    errors: {
      name: "Please enter your name.",
      email: "Please enter a valid email address.",
      message: `Please write between ${CONTACT_LIMITS.messageMin} and ${CONTACT_LIMITS.message} characters.`,
      captcha: "The bot check failed or expired. Please try again.",
      send: "Sending failed. Please try again later.",
      unavailable: "The contact form is temporarily unavailable. Please try again later.",
      waiting: "Please wait for the bot check to finish.",
    },
    privacy: "We use your email address only to reply to this message.",
  },
  ja: {
    name: "お名前",
    email: "メールアドレス",
    message: "お問い合わせ内容",
    messageHint: `${CONTACT_LIMITS.messageMin}〜${CONTACT_LIMITS.message}文字`,
    submit: "送信する",
    sending: "送信中…",
    sent: "送信しました。お問い合わせありがとうございます。",
    sendAnother: "別のお問い合わせを送る",
    errors: {
      name: "お名前を入力してください。",
      email: "正しいメールアドレスを入力してください。",
      message: `${CONTACT_LIMITS.messageMin}〜${CONTACT_LIMITS.message}文字で入力してください。`,
      captcha: "ボット確認に失敗したか、期限が切れました。もう一度お試しください。",
      send: "送信に失敗しました。時間をおいてもう一度お試しください。",
      unavailable: "現在お問い合わせフォームを利用できません。時間をおいてお試しください。",
      waiting: "ボット確認が終わるまでお待ちください。",
    },
    privacy: "メールアドレスは、このお問い合わせへの返信にのみ使用します。",
  },
};

type ErrorKey = keyof (typeof copy)["en"]["errors"];

export default function ContactForm({ lang }: { lang: string }) {
  const text = lang === "ja" ? copy.ja : copy.en;
  const widgetRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<string | null>(null);
  const [token, setToken] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<ErrorKey | null>(null);

  useEffect(() => {
    if (status === "sent") return;
    let cancelled = false;
    const mount = () => {
      if (cancelled || !widgetRef.current || !window.turnstile || widgetIdRef.current) return;
      widgetIdRef.current = window.turnstile.render(widgetRef.current, {
        sitekey: TURNSTILE_SITE_KEY,
        language: lang === "ja" ? "ja" : "en",
        theme: "auto",
        callback: (value) => setToken(value),
        "expired-callback": () => setToken(""),
        "error-callback": () => setToken(""),
      });
    };
    if (window.turnstile) {
      mount();
    } else {
      let script = document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT_SRC}"]`);
      if (!script) {
        script = document.createElement("script");
        script.src = SCRIPT_SRC;
        script.async = true;
        document.head.appendChild(script);
      }
      script.addEventListener("load", mount);
    }
    return () => {
      cancelled = true;
      if (widgetIdRef.current && window.turnstile) window.turnstile.remove(widgetIdRef.current);
      widgetIdRef.current = null;
    };
  }, [lang, status]);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    if (!token) {
      setError("waiting");
      return;
    }
    setStatus("sending");
    setError(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.get("name"),
          email: form.get("email"),
          message: form.get("message"),
          website: form.get("website"),
          token,
          lang,
        }),
      });
      const payload = (await res.json().catch(() => ({}))) as { error?: string; field?: string };
      if (res.ok) {
        setStatus("sent");
        return;
      }
      const key = (payload.error === "invalid" ? payload.field : payload.error) as ErrorKey;
      setError(key in text.errors ? key : "send");
    } catch {
      setError("send");
    }
    setStatus("idle");
    setToken("");
    if (widgetIdRef.current && window.turnstile) window.turnstile.reset(widgetIdRef.current);
  };

  if (status === "sent") {
    return (
      <div className="contact-done" role="status">
        <p>{text.sent}</p>
        <button type="button" className="lp-btn lp-btn-ghost" onClick={() => setStatus("idle")}>
          {text.sendAnother}
        </button>
      </div>
    );
  }

  return (
    <form className="contact-panel" onSubmit={onSubmit} noValidate>
      <label className="contact-field">
        <span>{text.name}</span>
        <input name="name" type="text" required maxLength={CONTACT_LIMITS.name} autoComplete="name" />
      </label>
      <label className="contact-field">
        <span>{text.email}</span>
        <input name="email" type="email" required maxLength={CONTACT_LIMITS.email} autoComplete="email" />
      </label>
      <label className="contact-field">
        <span>
          {text.message} <small>{text.messageHint}</small>
        </span>
        <textarea
          name="message"
          required
          rows={8}
          minLength={CONTACT_LIMITS.messageMin}
          maxLength={CONTACT_LIMITS.message}
        />
      </label>
      {/* Honeypot: hidden from people, filled by naive bots. */}
      <label className="contact-honeypot" aria-hidden>
        Website
        <input name="website" type="text" tabIndex={-1} autoComplete="off" />
      </label>
      <div ref={widgetRef} className="contact-turnstile" />
      {error && (
        <p className="contact-error" role="alert">
          {text.errors[error]}
        </p>
      )}
      <p className="contact-note">{text.privacy}</p>
      <div>
        <button type="submit" className="lp-btn lp-btn-primary" disabled={status === "sending"}>
          {status === "sending" ? text.sending : text.submit}
        </button>
      </div>
    </form>
  );
}
