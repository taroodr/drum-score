"use client";

import { useState, useEffect, useRef } from "react";
import { track } from "@/lib/analytics";
import { useAuth } from "@/components/AuthProvider";
import { useLanguage } from "@/components/LanguageProvider";
import { localePath } from "@/lib/locales";
import {
  listScores,
  deleteScore,
  duplicateScore,
  setScoreVisibility,
  type CloudScore,
} from "@/lib/firestore";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (score: CloudScore) => void;
  /** The score open in the editor, marked in the list. */
  currentScoreId?: string | null;
  /** A score's visibility changed here (keeps the editor's label in step). */
  onScoreUpdated?: (score: CloudScore) => void;
  onScoreDeleted?: (scoreId: string) => void;
};

export default function ScoreList({
  isOpen,
  onClose,
  onSelect,
  currentScoreId,
  onScoreUpdated,
  onScoreDeleted,
}: Props) {
  const { user } = useAuth();
  const { t, locale } = useLanguage();
  const [scores, setScores] = useState<CloudScore[]>([]);
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [duplicatingId, setDuplicatingId] = useState<string | null>(null);
  const [togglingPublicId, setTogglingPublicId] = useState<string | null>(null);
  const [togglingAuthorId, setTogglingAuthorId] = useState<string | null>(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!isOpen || !user) return;

    let cancelled = false;
    setLoading(true);

    listScores(user.uid)
      .then((list) => {
        if (!cancelled && isMountedRef.current) {
          setScores(list);
        }
      })
      .catch((error) => {
        if (!cancelled && isMountedRef.current) {
          console.error("Failed to load scores:", error);
        }
      })
      .finally(() => {
        if (!cancelled && isMountedRef.current) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, user]);

  const handleDelete = async (scoreId: string) => {
    if (!user) return;
    if (!window.confirm(t("cloud.deleteConfirm"))) return;

    setDeletingId(scoreId);
    try {
      const success = await deleteScore(user.uid, scoreId);
      if (success) onScoreDeleted?.(scoreId);
      if (success && isMountedRef.current) {
        setScores((prev) => prev.filter((s) => s.id !== scoreId));
      }
    } catch (error) {
      console.error("Failed to delete score:", error);
    } finally {
      if (isMountedRef.current) {
        setDeletingId(null);
      }
    }
  };

  const handleDuplicate = async (score: CloudScore) => {
    if (!user) return;

    setDuplicatingId(score.id);
    try {
      const newTitle = `${score.title} (${t("cloud.copy")})`;
      const newScore = await duplicateScore(user.uid, score.id, newTitle);
      if (newScore && isMountedRef.current) {
        setScores((prev) => [newScore, ...prev]);
      }
    } catch (error) {
      console.error("Failed to duplicate score:", error);
    } finally {
      if (isMountedRef.current) {
        setDuplicatingId(null);
      }
    }
  };

  const handleSelect = (score: CloudScore) => {
    onSelect(score);
    onClose();
  };

  const handleTogglePublic = async (score: CloudScore) => {
    if (!user) return;
    setTogglingPublicId(score.id);
    try {
      const nextIsPublic = !score.isPublic;
      const success = await setScoreVisibility(user.uid, score.id, {
        isPublic: nextIsPublic,
        authorNameVisible: nextIsPublic ? true : false,
        authorDisplayName: user.displayName || user.email || null,
        authorAvatarUrl: user.photoURL || null,
      });
      if (success) {
        track(nextIsPublic ? "publish_score" : "unpublish_score");
        const updated: CloudScore = {
          ...score,
          isPublic: nextIsPublic,
          publicId: nextIsPublic ? score.publicId || `${user.uid}_${score.id}` : null,
          authorNameVisible: nextIsPublic,
          authorDisplayNameSnapshot: nextIsPublic ? user.displayName || user.email || null : null,
        };
        onScoreUpdated?.(updated);
        if (isMountedRef.current) {
          setScores((prev) => prev.map((item) => (item.id === score.id ? updated : item)));
        }
      }
    } catch (error) {
      console.error("Failed to toggle score visibility:", error);
    } finally {
      if (isMountedRef.current) setTogglingPublicId(null);
    }
  };

  const handleToggleAuthorVisible = async (score: CloudScore) => {
    if (!user || !score.isPublic) return;
    setTogglingAuthorId(score.id);
    try {
      const nextAuthorVisible = !score.authorNameVisible;
      const success = await setScoreVisibility(user.uid, score.id, {
        isPublic: true,
        authorNameVisible: nextAuthorVisible,
        authorDisplayName: user.displayName || user.email || null,
        authorAvatarUrl: user.photoURL || null,
      });
      if (success) {
        const updated: CloudScore = {
          ...score,
          authorNameVisible: nextAuthorVisible,
          authorDisplayNameSnapshot: nextAuthorVisible ? user.displayName || user.email || null : null,
        };
        onScoreUpdated?.(updated);
        if (isMountedRef.current) {
          setScores((prev) => prev.map((item) => (item.id === score.id ? updated : item)));
        }
      }
    } catch (error) {
      console.error("Failed to toggle author visibility:", error);
    } finally {
      if (isMountedRef.current) setTogglingAuthorId(null);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{t("cloud.title")}</h3>
          <button type="button" className="modal-close" onClick={onClose}>
            &times;
          </button>
        </div>
        <div className="modal-body">
          {loading ? (
            <div className="score-list-loading">{t("cloud.loading")}</div>
          ) : scores.length === 0 ? (
            <div className="score-list-empty">{t("cloud.empty")}</div>
          ) : (
            <ul className="score-list">
              {scores.map((score) => {
                const busyPublic = togglingPublicId === score.id;
                const busyAuthor = togglingAuthorId === score.id;
                return (
                  <li key={score.id} className={`score-item ${score.id === currentScoreId ? "is-current" : ""}`}>
                    <button type="button" className="score-item-main" onClick={() => handleSelect(score)}>
                      <span className="score-title">{score.title}</span>
                      {score.id === currentScoreId && <span className="score-current">{t("cloud.editing")}</span>}
                    </button>
                    <div className="score-item-meta">
                      <span className={`score-badge ${score.isPublic ? "is-public" : ""}`}>
                        {score.isPublic ? `🌐 ${t("cloud.public")}` : `🔒 ${t("cloud.private")}`}
                      </span>
                      {score.isPublic && (
                        <span className="score-meta-text">
                          {score.authorNameVisible ? t("cloud.authorShown") : t("cloud.authorHidden")}
                        </span>
                      )}
                      <span className="score-meta-text">
                        {t("cloud.updated")} {score.updatedAt.toLocaleDateString(locale)}
                      </span>
                    </div>
                    <div className="score-item-actions">
                      <button type="button" onClick={() => handleTogglePublic(score)} disabled={busyPublic}>
                        {busyPublic ? "…" : score.isPublic ? t("cloud.makePrivate") : t("cloud.makePublic")}
                      </button>
                      {score.isPublic && (
                        <button type="button" onClick={() => handleToggleAuthorVisible(score)} disabled={busyAuthor}>
                          {busyAuthor ? "…" : score.authorNameVisible ? t("cloud.hideAuthor") : t("cloud.showAuthorAction")}
                        </button>
                      )}
                      {score.isPublic && score.publicId && (
                        <a href={localePath(locale, `/community/scores/${score.publicId}`)} target="_blank" rel="noopener noreferrer">
                          {t("cloud.viewPublic")} ↗
                        </a>
                      )}
                      <button type="button" onClick={() => handleDuplicate(score)} disabled={duplicatingId === score.id}>
                        {duplicatingId === score.id ? "…" : t("cloud.duplicate")}
                      </button>
                      <button
                        type="button"
                        className="is-danger"
                        onClick={() => handleDelete(score.id)}
                        disabled={deletingId === score.id}
                      >
                        {deletingId === score.id ? "…" : t("cloud.delete")}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
