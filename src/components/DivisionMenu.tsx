"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { DIVISION_OPTIONS, type Division } from "@/lib/scoreData";

export type DivisionScope = "beat" | "measure";

type Props = {
  /** Screen rectangle of the beat button the menu belongs to. */
  anchor: DOMRect;
  /** 1-based beat number within the measure. */
  beatNumber: number;
  current: number;
  canPaste: boolean;
  onSelect: (division: Division, scope: DivisionScope) => void;
  onCopy: () => void;
  onPaste: () => void;
  onClose: () => void;
};

const MENU_WIDTH = 340;
const EDGE = 8;

export default function DivisionMenu({
  anchor,
  beatNumber,
  current,
  canPaste,
  onSelect,
  onCopy,
  onPaste,
  onClose,
}: Props) {
  const { t } = useLanguage();
  const [scope, setScope] = useState<DivisionScope>("beat");
  const panelRef = useRef<HTMLDivElement | null>(null);

  // Keep the panel on screen: below the beat if it fits, otherwise above.
  useLayoutEffect(() => {
    const panel = panelRef.current;
    const height = panel?.offsetHeight ?? 0;
    const width = Math.min(MENU_WIDTH, window.innerWidth - EDGE * 2);
    const left = Math.min(
      Math.max(EDGE, anchor.left),
      window.innerWidth - width - EDGE
    );
    const below = anchor.bottom + 6;
    const top =
      below + height > window.innerHeight - EDGE && anchor.top - height - 6 > EDGE
        ? anchor.top - height - 6
        : below;
    if (panel) {
      panel.style.top = `${top}px`;
      panel.style.left = `${left}px`;
    }
  }, [anchor]);

  useEffect(() => {
    panelRef.current?.querySelector<HTMLButtonElement>(".division-option.active")?.focus();
  }, []);

  useEffect(() => {
    // Presses on a beat button are left to that button, which opens or
    // closes the menu itself.
    const handlePointer = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Element;
      if (panelRef.current?.contains(target)) return;
      if (target.closest?.(".division-beat")) return;
      onClose();
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const handleScroll = (event: Event) => {
      if (!panelRef.current?.contains(event.target as Node)) onClose();
    };
    document.addEventListener("mousedown", handlePointer);
    document.addEventListener("touchstart", handlePointer);
    document.addEventListener("keydown", handleKey);
    window.addEventListener("scroll", handleScroll, true);
    window.addEventListener("resize", onClose);
    return () => {
      document.removeEventListener("mousedown", handlePointer);
      document.removeEventListener("touchstart", handlePointer);
      document.removeEventListener("keydown", handleKey);
      window.removeEventListener("scroll", handleScroll, true);
      window.removeEventListener("resize", onClose);
    };
  }, [onClose]);

  return (
    <div
      ref={panelRef}
      className="division-menu"
      role="dialog"
      aria-label={t("division.menu.title", { beat: String(beatNumber) })}
      style={{ top: anchor.bottom + 6, left: anchor.left }}
    >
      <div className="division-menu-head">
        <strong>{t("division.menu.title", { beat: String(beatNumber) })}</strong>
        <span>{t("division.menu.hint")}</span>
      </div>

      <div className="division-menu-scope" role="radiogroup">
        {(["beat", "measure"] as const).map((value) => (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={scope === value}
            className={scope === value ? "active" : ""}
            onClick={() => setScope(value)}
          >
            {t(`division.menu.scope.${value}`)}
          </button>
        ))}
      </div>

      <div className="division-menu-options">
        {DIVISION_OPTIONS.map((division) => (
          <button
            key={division}
            type="button"
            className={`division-option ${
              scope === "beat" && current === division ? "active" : ""
            }`}
            aria-pressed={scope === "beat" && current === division}
            onClick={() => onSelect(division, scope)}
          >
            <span className="division-option-number">{division}</span>
            <span className="division-option-name">
              {t(`division.name.${division}`)}
            </span>
          </button>
        ))}
      </div>

      <div className="division-menu-actions">
        <button type="button" onClick={onCopy}>
          {t("division.menu.copy")}
        </button>
        <button type="button" onClick={onPaste} disabled={!canPaste}>
          {t("division.menu.paste")}
        </button>
      </div>
    </div>
  );
}
