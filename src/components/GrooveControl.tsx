"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { track } from "@/lib/analytics";
import {
  GROOVE_GROUPS,
  GROOVE_MAX_MS,
  GROOVE_MIN_MS,
  GROOVE_PRESET_NAMES,
  GROOVE_PRESETS,
  groovePresetOf,
  parseGrooveOffsets,
  type GrooveOffsets,
  type GroovePreset,
} from "@/lib/groove";

const STORAGE_KEY = "drum-score:groove";

/** Playback feel, remembered in this browser (a playback preference, not score data). */
export function useGrooveSetting() {
  const [groove, setGrooveState] = useState<GrooveOffsets>({ ...GROOVE_PRESETS.straight });

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- read once after mount (no SSR access to storage)
      if (raw) setGrooveState(parseGrooveOffsets(JSON.parse(raw)));
    } catch {
      // ignore broken storage
    }
  }, []);

  const setGroove = useCallback((next: GrooveOffsets) => {
    setGrooveState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore (private mode etc.)
    }
  }, []);

  return [groove, setGroove] as const;
}

/**
 * "Feel" select (Straight / Laid-back / Deep / Custom) plus an "Adjust" panel
 * with a slider per instrument group. Positive = behind the beat.
 */
export default function GrooveControl({
  groove,
  onChange,
}: {
  groove: GrooveOffsets;
  onChange: (next: GrooveOffsets) => void;
}) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const preset = groovePresetOf(groove);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const applyPreset = (name: GroovePreset) => {
    onChange({ ...GROOVE_PRESETS[name] });
    track("change_feel", { feel: name });
  };

  return (
    <div className="toolbar-group groove-control" ref={wrapRef}>
      <label htmlFor="groove-select">{t("controls.feel")}</label>
      <div className="measure-input groove-row">
        <select
          id="groove-select"
          value={preset}
          onChange={(event) => {
            const value = event.target.value;
            if (value === "custom") {
              setOpen(true);
              return;
            }
            applyPreset(value as GroovePreset);
          }}
        >
          {GROOVE_PRESET_NAMES.map((name) => (
            <option key={name} value={name}>
              {t(`controls.feel.${name}`)}
            </option>
          ))}
          <option value="custom">{t("controls.feel.custom")}</option>
        </select>
        <button
          type="button"
          className={`groove-adjust${open ? " active" : ""}`}
          aria-expanded={open}
          aria-controls="groove-panel"
          onClick={() => setOpen((v) => !v)}
        >
          {t("controls.feel.adjust")}
        </button>
      </div>

      {open && (
        <div className="groove-panel" id="groove-panel" role="dialog" aria-label={t("controls.feel")}>
          <p className="groove-hint">{t("controls.feel.hint")}</p>
          {GROOVE_GROUPS.map((group) => (
            <div key={group} className="groove-slider">
              <span className="groove-slider-name">{t(`controls.feel.${group}`)}</span>
              <input
                type="range"
                min={GROOVE_MIN_MS}
                max={GROOVE_MAX_MS}
                step={1}
                value={groove[group]}
                aria-label={t(`controls.feel.${group}`)}
                onChange={(event) => onChange({ ...groove, [group]: Number(event.target.value) })}
                onPointerUp={() => track("change_feel", { feel: "custom" })}
              />
              <span className="groove-slider-value">
                {groove[group] > 0 ? "+" : ""}
                {groove[group]}ms
              </span>
            </div>
          ))}
          <div className="groove-panel-actions">
            {GROOVE_PRESET_NAMES.map((name) => (
              <button
                key={name}
                type="button"
                className={preset === name ? "active" : ""}
                onClick={() => applyPreset(name)}
              >
                {t(`controls.feel.${name}`)}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
