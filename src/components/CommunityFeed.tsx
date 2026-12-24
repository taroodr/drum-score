"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import ScorePreview from "@/components/ScorePreview";
import TagChips from "@/components/TagChips";
import { localePath } from "@/lib/locales";
import { officialBadgeLabel } from "@/lib/official";
import type { CommunityFeedItem } from "@/lib/communityFeed";

type Props = {
  lang: string;
  initialItems: CommunityFeedItem[];
  initialNextPageToken: string | null;
};

const copy = {
  en: {
    empty: "No public scores yet.",
    loading: "Loading…",
    end: "You've reached the end.",
    retry: "Couldn't load more scores. Try again",
    unknown: "Unknown user",
    measures: (n: number) => `${n} ${n === 1 ? "measure" : "measures"}`,
    preview: (title: string) => `First measures of “${title}”`,
    open: "Open score",
  },
  ja: {
    empty: "公開譜面はまだありません。",
    loading: "読み込み中…",
    end: "すべての譜面を表示しました。",
    retry: "読み込めませんでした。もう一度試す",
    unknown: "不明なユーザー",
    measures: (n: number) => `${n}小節`,
    preview: (title: string) => `「${title}」の冒頭の楽譜`,
    open: "譜面を開く",
  },
};

// Fixed time zone so the server and the browser print the same date.
const formatDate = (iso: string, lang: string) =>
  new Intl.DateTimeFormat(lang === "ja" ? "ja-JP" : "en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: lang === "ja" ? "Asia/Tokyo" : "UTC",
  }).format(new Date(iso));

export default function CommunityFeed({ lang, initialItems, initialNextPageToken }: Props) {
  const text = lang === "ja" ? copy.ja : copy.en;
  const [items, setItems] = useState(initialItems);
  const [nextPageToken, setNextPageToken] = useState(initialNextPageToken);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const loadingRef = useRef(false);

  const loadMore = useCallback(async () => {
    if (!nextPageToken || loadingRef.current) return;
    loadingRef.current = true;
    setStatus("loading");
    try {
      const res = await fetch(
        `/api/community/scores?pageToken=${encodeURIComponent(nextPageToken)}`
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const payload = (await res.json()) as {
        items: CommunityFeedItem[];
        nextPageToken: string | null;
      };
      setItems((prev) => {
        const seen = new Set(prev.map((item) => item.id));
        return [...prev, ...payload.items.filter((item) => !seen.has(item.id))];
      });
      setNextPageToken(payload.nextPageToken);
      setStatus("idle");
    } catch (error) {
      console.error("Failed to load more community scores", error);
      setStatus("error");
    } finally {
      loadingRef.current = false;
    }
  }, [nextPageToken]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !nextPageToken || status === "error") return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) loadMore();
      },
      { rootMargin: "800px 0px" }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [loadMore, nextPageToken, status]);

  if (items.length === 0) {
    return <p className="feed-empty">{text.empty}</p>;
  }

  return (
    <>
      <ol className="feed">
        {items.map((item) => {
          const href = localePath(lang, `/community/scores/${item.id}`);
          const name = item.author?.name || (item.author?.username ? `@${item.author.username}` : null);
          const initial = (name || "?").replace(/^@/, "").slice(0, 1).toUpperCase();
          const profileHref = item.author?.username ? `/${item.author.username}` : null;
          const avatar = item.author?.avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={item.author.avatarUrl} alt="" referrerPolicy="no-referrer" />
          ) : (
            <span>{initial}</span>
          );
          return (
            <li key={item.id} className="feed-item">
              {profileHref ? (
                <Link href={profileHref} className="feed-avatar" aria-label={`@${item.author?.username}`}>
                  {avatar}
                </Link>
              ) : (
                <span className="feed-avatar" aria-hidden>
                  {avatar}
                </span>
              )}
              <article className="feed-body">
                <header className="feed-head">
                  {profileHref ? (
                    <Link href={profileHref} className="feed-name">
                      {name || text.unknown}
                    </Link>
                  ) : (
                    <span className="feed-name">{name || text.unknown}</span>
                  )}
                  {item.official && (
                    <span className="official-badge feed-badge">{officialBadgeLabel(lang)}</span>
                  )}
                  {item.author?.username && (
                    <span className="feed-handle">@{item.author.username}</span>
                  )}
                  <span className="feed-dot" aria-hidden>
                    ·
                  </span>
                  <time dateTime={item.updatedAt} className="feed-date">
                    {formatDate(item.updatedAt, lang)}
                  </time>
                </header>
                <h2 className="feed-title">
                  <Link href={href}>{item.title}</Link>
                </h2>
                <TagChips tags={item.tags ?? []} lang={lang} className="feed-tags" />
                <Link href={href} className="feed-score" tabIndex={-1}>
                  <ScorePreview id={item.id} preview={item.preview} label={text.preview(item.title)} />
                </Link>
                <footer className="feed-meta">
                  <span>
                    {item.beatsPerMeasure}/4 · {text.measures(item.totalMeasures)}
                  </span>
                  <Link href={href} className="feed-open">
                    {text.open} →
                  </Link>
                </footer>
              </article>
            </li>
          );
        })}
      </ol>
      <div ref={sentinelRef} className="feed-status" aria-live="polite">
        {status === "loading" && text.loading}
        {status === "error" && (
          <button type="button" className="ghost" onClick={loadMore}>
            {text.retry}
          </button>
        )}
        {status === "idle" && !nextPageToken && text.end}
      </div>
    </>
  );
}
