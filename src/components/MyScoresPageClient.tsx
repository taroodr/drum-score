"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import ScorePreview from "@/components/ScorePreview";
import TagChips from "@/components/TagChips";
import { buildPreview } from "@/lib/communityFeed";
import { localePath } from "@/lib/locales";
import { listMyScoresPaginated, type CloudScore } from "@/lib/firestore";
import {
  EDITOR_HANDOFF_KEY,
  upgradeSavedGrid,
  type HandoffCloudScore,
  type SavedScoreData,
} from "@/lib/scoreData";

type Props = {
  lang: string;
  pageSize?: number;
};

const copy = {
  en: {
    loading: "Loading…",
    signIn: "Please sign in to view your scores.",
    empty: "No cloud scores yet. Save a score from the editor.",
    openEditor: "Open the editor",
    end: "You've reached the end.",
    retry: "Couldn't load more scores. Try again",
    public: "Public",
    private: "Private",
    measures: (n: number) => `${n} ${n === 1 ? "measure" : "measures"}`,
    preview: (title: string) => `First measures of “${title}”`,
    edit: "Edit",
    publicPage: "Public page",
  },
  ja: {
    loading: "読み込み中…",
    signIn: "このページを見るにはログインしてください。",
    empty: "クラウドに保存した譜面はまだありません。エディタで保存してください。",
    openEditor: "エディタを開く",
    end: "すべての譜面を表示しました。",
    retry: "読み込めませんでした。もう一度試す",
    public: "公開中",
    private: "非公開",
    measures: (n: number) => `${n}小節`,
    preview: (title: string) => `「${title}」の冒頭の楽譜`,
    edit: "編集する",
    publicPage: "公開ページ",
  },
};

const formatDate = (date: Date, lang: string) =>
  new Intl.DateTimeFormat(lang === "ja" ? "ja-JP" : "en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);

/** Your cloud scores as a single-column feed, loading more as you scroll (like Community). */
export default function MyScoresPageClient({ lang, pageSize = 20 }: Props) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const text = lang === "ja" ? copy.ja : copy.en;
  const [scores, setScores] = useState<CloudScore[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [loadedOnce, setLoadedOnce] = useState(false);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const loadingRef = useRef(false);
  const uid = user?.uid ?? null;

  // Start over when the signed-in user changes.
  useEffect(() => {
    setScores([]);
    setCursor(null);
    setHasMore(true);
    setLoadedOnce(false);
    setStatus("idle");
  }, [uid]);

  const loadMore = useCallback(async () => {
    if (!uid || !hasMore || loadingRef.current) return;
    loadingRef.current = true;
    setStatus("loading");
    try {
      const result = await listMyScoresPaginated(uid, pageSize, cursor);
      setScores((prev) => {
        const seen = new Set(prev.map((score) => score.id));
        return [...prev, ...result.items.filter((score) => !seen.has(score.id))];
      });
      setCursor(result.nextCursor);
      setHasMore(!!result.nextCursor);
      setStatus("idle");
    } catch (error) {
      console.error("Failed to load my scores", error);
      setStatus("error");
    } finally {
      loadingRef.current = false;
      setLoadedOnce(true);
    }
  }, [uid, hasMore, pageSize, cursor]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!uid || !sentinel || !hasMore || status === "error") return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) loadMore();
      },
      { rootMargin: "800px 0px" }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [uid, loadMore, hasMore, status]);

  const openInEditor = useCallback(
    (score: CloudScore) => {
      const cloudScore: HandoffCloudScore = {
        id: score.id,
        title: score.title,
        isPublic: score.isPublic,
        publicId: score.publicId,
        authorNameVisible: score.authorNameVisible,
        tags: score.tags,
      };
      window.localStorage.setItem(
        EDITOR_HANDOFF_KEY,
        JSON.stringify({ ...(score.data as object), cloudScore })
      );
      router.push(localePath(lang, "/editor"));
    },
    [lang, router]
  );

  const cards = useMemo(
    () =>
      scores.map((score) => {
        const data = upgradeSavedGrid(score.data as SavedScoreData);
        return {
          score,
          preview: buildPreview(data),
          beats: data.beatsPerMeasure || 4,
          measures: Math.max(1, data.measures || 1),
        };
      }),
    [scores]
  );

  if (loading) return <p className="feed-empty">{text.loading}</p>;
  if (!user) return <p className="feed-empty">{text.signIn}</p>;

  if (loadedOnce && status !== "error" && scores.length === 0) {
    return (
      <p className="feed-empty">
        {text.empty} <Link href={localePath(lang, "/editor")}>{text.openEditor} →</Link>
      </p>
    );
  }

  return (
    <>
      <ol className="feed">
        {cards.map(({ score, preview, beats, measures }) => {
          const publicHref =
            score.isPublic && score.publicId
              ? localePath(lang, `/community/scores/${score.publicId}`)
              : null;
          return (
            <li key={score.id} className="feed-item feed-item-plain">
              <article className="feed-body">
                <header className="feed-head">
                  <span className={`my-score-status ${score.isPublic ? "is-public" : ""}`}>
                    {score.isPublic ? text.public : text.private}
                  </span>
                  <span className="feed-dot" aria-hidden>
                    ·
                  </span>
                  <time dateTime={score.updatedAt.toISOString()} className="feed-date">
                    {formatDate(score.updatedAt, lang)}
                  </time>
                </header>
                <h2 className="feed-title">
                  <button type="button" className="feed-title-button" onClick={() => openInEditor(score)}>
                    {score.title}
                  </button>
                </h2>
                <TagChips tags={score.tags ?? []} lang={lang} className="feed-tags" />
                <button
                  type="button"
                  className="feed-score feed-score-button"
                  tabIndex={-1}
                  onClick={() => openInEditor(score)}
                >
                  <ScorePreview id={`my:${score.id}:${score.updatedAt.getTime()}`} preview={preview} label={text.preview(score.title)} />
                </button>
                <footer className="feed-meta">
                  <span>
                    {beats}/4 · {text.measures(measures)}
                  </span>
                  <span className="feed-actions">
                    {publicHref && (
                      <Link href={publicHref} className="feed-open feed-open-sub">
                        {text.publicPage}
                      </Link>
                    )}
                    <button type="button" className="feed-open feed-open-button" onClick={() => openInEditor(score)}>
                      {text.edit} →
                    </button>
                  </span>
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
        {status === "idle" && loadedOnce && !hasMore && text.end}
      </div>
    </>
  );
}
