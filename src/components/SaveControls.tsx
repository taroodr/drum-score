"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { localePath } from "@/lib/locales";
import type { CurrentScore, SaveDetails } from "@/hooks/useScoreSave";
import { MAX_TAGS, TAGS, TAG_GROUPS, sanitizeTags, tagLabel } from "@/lib/tags";

type DialogMode = SaveDetails["mode"];

type Props = {
  signedIn: boolean;
  currentScore: CurrentScore | null;
  isDirty: boolean;
  isSaving: boolean;
  savedTick: number;
  onOverwrite: () => Promise<boolean>;
  onSaveWithDetails: (details: SaveDetails) => Promise<boolean>;
  onNewScore: () => void;
  onLoad: () => void;
  onClear: () => void;
  /** Runs the action, signing in with Google first when signed out. */
  withSignIn: (action: () => void) => void;
};

/** "Which score is this" + save / save as / details, at the top of the editor bar. */
export default function SaveControls({
  signedIn,
  currentScore,
  isDirty,
  isSaving,
  savedTick,
  onOverwrite,
  onSaveWithDetails,
  onNewScore,
  onLoad,
  onClear,
  withSignIn,
}: Props) {
  const { t, locale: lang } = useLanguage();
  const [dialog, setDialog] = useState<DialogMode | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  // Show "✓ Saved" for a moment after each save.
  useEffect(() => {
    if (!savedTick) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setJustSaved(true);
    const timer = window.setTimeout(() => setJustSaved(false), 2500);
    return () => window.clearTimeout(timer);
  }, [savedTick]);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointer = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const confirmDiscard = useCallback(
    () => !isDirty || window.confirm(t("cloud.leaveWarning")),
    [isDirty, t]
  );

  /** The main button: overwrite when editing your score, else open the save dialog. */
  const primary = useCallback(() => {
    if (currentScore && signedIn) {
      if (isDirty && !isSaving) void onOverwrite();
      return;
    }
    withSignIn(() => setDialog("new"));
  }, [currentScore, signedIn, isDirty, isSaving, onOverwrite, withSignIn]);

  // Cmd/Ctrl + S does what the main button does.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        if (!dialog) primary();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [primary, dialog]);

  const editing = !!currentScore && signedIn;
  const publicHref =
    currentScore?.isPublic && currentScore.publicId
      ? localePath(lang, `/community/scores/${currentScore.publicId}`)
      : null;

  return (
    <div className="save-bar">
      <div className="save-doc" aria-live="polite">
        {currentScore ? (
          <>
            <span className="save-doc-title" title={currentScore.title}>
              {currentScore.title}
            </span>
            <span className={`save-doc-visibility ${currentScore.isPublic ? "is-public" : ""}`}>
              {currentScore.isPublic ? t("cloud.public") : t("cloud.private")}
            </span>
          </>
        ) : (
          <span className="save-doc-title is-new">{t("cloud.newScoreLabel")}</span>
        )}
        {isDirty ? (
          <span className="save-doc-state is-dirty">● {t("cloud.unsaved")}</span>
        ) : justSaved ? (
          <span className="save-doc-state is-saved">✓ {t("cloud.saved")}</span>
        ) : null}
        {publicHref && (
          <a className="save-doc-link" href={publicHref} target="_blank" rel="noopener noreferrer">
            {t("cloud.viewPublic")} ↗
          </a>
        )}
      </div>

      <div className="button-row save-actions">
        <div className={`save-split ${editing ? "has-menu" : ""}`} ref={menuRef}>
          <button
            type="button"
            className="save-primary"
            onClick={primary}
            disabled={isSaving || (editing && !isDirty)}
            title={editing ? `${t("cloud.overwrite")} (⌘S)` : undefined}
          >
            {isSaving ? t("cloud.saving") : editing ? t("cloud.overwrite") : `${t("cloud.save")}…`}
          </button>
          {editing && (
            <button
              type="button"
              className="save-menu-toggle"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              aria-label={t("cloud.moreSaveOptions")}
              onClick={() => setMenuOpen((open) => !open)}
              disabled={isSaving}
            >
              ▾
            </button>
          )}
          {menuOpen && (
            <div className="save-menu" role="menu">
              <button type="button" role="menuitem" onClick={() => { setMenuOpen(false); setDialog("copy"); }}>
                {t("cloud.saveAs")}…
              </button>
              <button type="button" role="menuitem" onClick={() => { setMenuOpen(false); setDialog("details"); }}>
                {t("cloud.editDetails")}…
              </button>
              <hr />
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  if (confirmDiscard()) onNewScore();
                }}
              >
                {t("cloud.newScore")}
              </button>
            </div>
          )}
        </div>
        <button type="button" className="ghost" onClick={() => withSignIn(() => { if (confirmDiscard()) onLoad(); })}>
          {t("cloud.load")}
        </button>
        <button type="button" className="ghost" onClick={onClear}>
          {t("controls.storage.clear")}
        </button>
      </div>

      {dialog && (
        <SaveDialog
          key={dialog}
          mode={dialog}
          currentScore={currentScore}
          isSaving={isSaving}
          onCancel={() => setDialog(null)}
          onSubmit={async (details) => {
            if (await onSaveWithDetails(details)) setDialog(null);
          }}
        />
      )}
    </div>
  );
}

type DialogProps = {
  mode: DialogMode;
  currentScore: CurrentScore | null;
  isSaving: boolean;
  onCancel: () => void;
  onSubmit: (details: SaveDetails) => void;
};

/** New save, save as a copy, or rename / change visibility — one form for all three. */
function SaveDialog({ mode, currentScore, isSaving, onCancel, onSubmit }: DialogProps) {
  const { t } = useLanguage();
  const editingDetails = mode === "details" && currentScore;
  const [title, setTitle] = useState(() =>
    mode === "copy" && currentScore
      ? t("cloud.copyOf", { value: currentScore.title })
      : editingDetails
        ? currentScore.title
        : ""
  );
  // New scores and copies start private; editing keeps the score's setting.
  const [isPublic, setIsPublic] = useState(editingDetails ? currentScore.isPublic : false);
  const [authorNameVisible, setAuthorNameVisible] = useState(
    editingDetails && currentScore.isPublic ? currentScore.authorNameVisible : true
  );
  // A copy keeps the original's tags; a new score starts with none.
  const [tags, setTags] = useState<string[]>(() => (currentScore && mode !== "new" ? currentScore.tags : []));

  const heading =
    mode === "copy" ? t("cloud.saveAsTitle") : mode === "details" ? t("cloud.detailsTitle") : t("cloud.saveTitle");

  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div
        className="modal-content modal-small save-dialog"
        role="dialog"
        aria-modal="true"
        aria-label={heading}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h3>{heading}</h3>
          <button type="button" className="modal-close" onClick={onCancel} aria-label={t("cloud.cancel")}>
            &times;
          </button>
        </div>
        <form
          className="modal-body"
          onSubmit={(e) => {
            e.preventDefault();
            if (!isSaving) onSubmit({ mode, title, isPublic, authorNameVisible, tags });
          }}
        >
          <label className="save-dialog-label">
            {t("cloud.scoreName")}
            <input
              type="text"
              className="save-dialog-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t("cloud.untitled")}
              maxLength={120}
              autoFocus
            />
          </label>

          <fieldset className="save-visibility">
            <legend>{t("cloud.visibility")}</legend>
            <label className={`save-visibility-option ${!isPublic ? "is-selected" : ""}`}>
              <input type="radio" name="visibility" checked={!isPublic} onChange={() => setIsPublic(false)} />
              <span>
                <strong>🔒 {t("cloud.private")}</strong>
                <small>{t("cloud.privateHint")}</small>
              </span>
            </label>
            <label className={`save-visibility-option ${isPublic ? "is-selected" : ""}`}>
              <input type="radio" name="visibility" checked={isPublic} onChange={() => setIsPublic(true)} />
              <span>
                <strong>🌐 {t("cloud.public")}</strong>
                <small>{t("cloud.publicHint")}</small>
              </span>
            </label>
            {isPublic && (
              <label className="save-author">
                <input
                  type="checkbox"
                  checked={authorNameVisible}
                  onChange={(e) => setAuthorNameVisible(e.target.checked)}
                />
                {t("cloud.showAuthor")}
              </label>
            )}
          </fieldset>

          <TagPicker value={tags} onChange={setTags} />

          <div className="save-dialog-actions">
            <button type="submit" disabled={isSaving}>
              {isSaving ? t("cloud.saving") : t("cloud.save")}
            </button>
            <button type="button" className="ghost" onClick={onCancel}>
              {t("cloud.cancel")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/** Pick up to MAX_TAGS tags from the fixed vocabulary, grouped by kind. */
function TagPicker({ value, onChange }: { value: string[]; onChange: (tags: string[]) => void }) {
  const { t, locale } = useLanguage();
  const selected = new Set(value);
  const full = value.length >= MAX_TAGS;
  const toggle = (id: string) => {
    if (selected.has(id)) onChange(value.filter((tag) => tag !== id));
    else if (!full) onChange(sanitizeTags([...value, id]));
  };
  return (
    <fieldset className="save-tags">
      <legend>
        {t("cloud.tags")} <small>{t("cloud.tagsHint", { value: String(MAX_TAGS) })}</small>
      </legend>
      {TAG_GROUPS.map((group) => (
        <div key={group} className="save-tag-group">
          <span className="save-tag-group-label">{t(`tags.group.${group}`)}</span>
          <div className="save-tag-chips">
            {TAGS.filter((tag) => tag.group === group).map((tag) => {
              const on = selected.has(tag.id);
              return (
                <button
                  key={tag.id}
                  type="button"
                  className={`tag-chip ${on ? "is-on" : ""}`}
                  aria-pressed={on}
                  disabled={!on && full}
                  onClick={() => toggle(tag.id)}
                >
                  {tagLabel(tag.id, locale)}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </fieldset>
  );
}
