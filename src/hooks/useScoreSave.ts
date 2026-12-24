"use client";

import { useCallback, useState, useEffect } from "react";
import { track } from "@/lib/analytics";
import { useAuth } from "@/components/AuthProvider";
import { useLanguage } from "@/components/LanguageProvider";
import { saveScore, type CloudScore, type SavedGrid as CloudSavedGrid } from "@/lib/firestore";
import type { NoteType } from "@/components/DrumGrid";
import {
  EDITOR_HANDOFF_KEY,
  type HandoffCloudScore,
  LEGACY_LOCAL_SAVE_KEY,
  SCORE_DATA_VERSION,
  upgradeSavedGrid,
  type SavedScoreData,
} from "@/lib/scoreData";

type NoteData = {
  duration: number;
  type: NoteType;
};

export type SavedGrid = {
  version: 9 | 8 | 7 | 6 | 5 | 4 | 3 | 2 | 1;
  measures: number;
  beatsPerMeasure: number;
  subdivisions: number;
  notes: string[] | { row: number; tick: number; duration: number; type?: NoteType }[];
  subdivisionsPerMeasure?: number[];
  subdivisionsPerBeat?: number[];
  tripletBeats?: string[];
};

const makeKey = (row: number, tick: number) => `${row}:${tick}`;

const parseKey = (key: string) => {
  const [rowStr, tickStr] = key.split(":");
  const row = Number(rowStr);
  const tick = Number(tickStr);
  if (Number.isNaN(row) || Number.isNaN(tick)) return null;
  return { row, tick };
};

interface UseScoreSaveOptions {
  measures: number;
  beatsPerMeasure: number;
  subdivisionsByBeat: number[];
  notes: Map<string, NoteData>;
  setMeasures: (measures: number) => void;
  setSubdivisionsByBeat: (subdivisions: number[]) => void;
  setNotes: (notes: Map<string, NoteData>) => void;
  createDefaultNotes: (measures: number) => Map<string, NoteData>;
  deserializeNotes: (
    parsed: SavedGrid,
    safeMeasures: number,
    safeSubdivisions: number
  ) => Map<string, NoteData>;
  clampMeasures: (value: number) => number;
}

interface UseScoreSaveReturn {
  lastSavedAt: { key: string; detail?: string } | null;
  scoreTitle: string;
  setScoreTitle: (title: string) => void;
  currentScoreId: string | null;
  showScoreList: boolean;
  setShowScoreList: (show: boolean) => void;
  showSaveDialog: boolean;
  setShowSaveDialog: (show: boolean) => void;
  isSaving: boolean;
  handleCloudSave: () => Promise<void>;
  handleCloudLoad: (score: CloudScore) => void;
  buildSavePayload: () => SavedGrid;
  loadInitialScore: () => void;
}

export function useScoreSave({
  measures,
  beatsPerMeasure,
  subdivisionsByBeat,
  notes,
  setMeasures,
  setSubdivisionsByBeat,
  setNotes,
  createDefaultNotes,
  deserializeNotes,
  clampMeasures,
}: UseScoreSaveOptions): UseScoreSaveReturn {
  const { t } = useLanguage();
  const { user } = useAuth();

  const [lastSavedAt, setLastSavedAt] = useState<{ key: string; detail?: string } | null>(null);
  const [scoreTitle, setScoreTitle] = useState("");
  const [currentScoreId, setCurrentScoreId] = useState<string | null>(null);
  const [showScoreList, setShowScoreList] = useState(false);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const buildSavePayload = useCallback((): SavedGrid => {
    return {
      version: SCORE_DATA_VERSION as 9,
      measures,
      beatsPerMeasure,
      subdivisions: 4,
      subdivisionsPerBeat: subdivisionsByBeat,
      notes: Array.from(notes.entries()).map(([key, noteData]) => {
        const parsedKey = parseKey(key);
        return {
          row: parsedKey?.row ?? 0,
          tick: parsedKey?.tick ?? 0,
          duration: noteData.duration,
          type: noteData.type,
        };
      }),
    };
  }, [measures, beatsPerMeasure, subdivisionsByBeat, notes]);

  const handleCloudSave = useCallback(async () => {
    if (!user) return;
    const title = scoreTitle.trim() || t("cloud.untitled");
    setIsSaving(true);
    try {
      const payload = buildSavePayload();
      const id = await saveScore(user.uid, title, payload as CloudSavedGrid, currentScoreId || undefined);
      if (id) {
        track("save_cloud", { measures: payload.measures, new_score: !currentScoreId });
        // The score now lives in the cloud; drop the old in-browser copy.
        window.localStorage.removeItem(LEGACY_LOCAL_SAVE_KEY);
        setCurrentScoreId(id);
        setScoreTitle(title);
        setLastSavedAt({
          key: "status.cloud.saved",
          detail: title,
        });
      } else {
        setLastSavedAt({ key: "status.cloud.saveFailed" });
      }
    } finally {
      setIsSaving(false);
      setShowSaveDialog(false);
    }
  }, [user, scoreTitle, t, buildSavePayload, currentScoreId]);

  const handleCloudLoad = useCallback((score: CloudScore) => {
    const parsed = upgradeSavedGrid(score.data as SavedScoreData) as SavedGrid;
    const safeMeasures = clampMeasures(parsed.measures ?? 2);
    const totalBeats = safeMeasures * beatsPerMeasure;
    const fallbackSubdivisions =
      typeof parsed.subdivisions === "number" ? parsed.subdivisions : 4;
    const safeSubdivisionsByBeat =
      parsed.subdivisionsPerBeat?.length === totalBeats
        ? parsed.subdivisionsPerBeat
        : parsed.subdivisionsPerMeasure?.length === safeMeasures
          ? Array.from({ length: totalBeats }, (_, index) => {
              const measureIndex = Math.floor(index / beatsPerMeasure);
              return parsed.subdivisionsPerMeasure?.[measureIndex] ?? 4;
            })
          : Array.from({ length: totalBeats }, () => fallbackSubdivisions);
    const filtered = deserializeNotes(
      parsed as SavedGrid,
      safeMeasures,
      fallbackSubdivisions
    );
    setMeasures(safeMeasures);
    setSubdivisionsByBeat(safeSubdivisionsByBeat);
    setNotes(filtered);
    setCurrentScoreId(score.id);
    setScoreTitle(score.title);
    setLastSavedAt({
      key: "status.cloud.loaded",
      detail: score.title,
    });
  }, [beatsPerMeasure, clampMeasures, deserializeNotes, setMeasures, setSubdivisionsByBeat, setNotes]);

  /**
   * What the editor opens with: a score handed over from another page (used
   * once), else a score left by the old in-browser save, else the default.
   */
  const loadInitialScore = useCallback(() => {
    const handoff = window.localStorage.getItem(EDITOR_HANDOFF_KEY);
    if (handoff) window.localStorage.removeItem(EDITOR_HANDOFF_KEY);
    const raw = handoff ?? window.localStorage.getItem(LEGACY_LOCAL_SAVE_KEY);
    if (!raw) {
      const defaultMeasures = 2;
      setMeasures(defaultMeasures);
      setSubdivisionsByBeat(
        Array.from({ length: defaultMeasures * beatsPerMeasure }, () => 4)
      );
      setNotes(createDefaultNotes(defaultMeasures));
      setLastSavedAt({ key: "status.loaded.default" });
      return;
    }
    try {
      const json = JSON.parse(raw) as SavedScoreData & { cloudScore?: HandoffCloudScore };
      const fromCloud = handoff && json.cloudScore?.id ? json.cloudScore : null;
      const parsed = upgradeSavedGrid(json) as SavedGrid;
      if (
        typeof parsed.version !== "number" ||
        parsed.version < 1 ||
        parsed.version > SCORE_DATA_VERSION
      )
        return;
      const safeMeasures = clampMeasures(parsed.measures ?? 2);
      const totalBeats = safeMeasures * beatsPerMeasure;
      const fallbackSubdivisions =
        typeof parsed.subdivisions === "number" ? parsed.subdivisions : 4;
      const safeSubdivisionsByBeat =
        parsed.subdivisionsPerBeat?.length === totalBeats
          ? parsed.subdivisionsPerBeat
          : parsed.subdivisionsPerMeasure?.length === safeMeasures
            ? Array.from({ length: totalBeats }, (_, index) => {
                const measureIndex = Math.floor(index / beatsPerMeasure);
                return parsed.subdivisionsPerMeasure?.[measureIndex] ?? 4;
              })
            : Array.from({ length: totalBeats }, () => fallbackSubdivisions);
      const filtered = deserializeNotes(
        parsed,
        safeMeasures,
        fallbackSubdivisions
      );
      const shouldSeedDefault =
        (Array.isArray(parsed.notes) && parsed.notes.length === 0) ||
        filtered.size === 0;
      setMeasures(safeMeasures);
      setSubdivisionsByBeat(safeSubdivisionsByBeat);
      setNotes(shouldSeedDefault ? createDefaultNotes(safeMeasures) : filtered);
      if (fromCloud) {
        setCurrentScoreId(fromCloud.id);
        setScoreTitle(fromCloud.title);
        setLastSavedAt({ key: "status.cloud.loaded", detail: fromCloud.title });
        return;
      }
      setLastSavedAt({
        key: shouldSeedDefault
          ? "status.loaded.default"
          : "status.loaded.local",
      });
    } catch (error) {
      console.warn("Failed to load saved drum score", error);
    }
  }, [beatsPerMeasure, clampMeasures, createDefaultNotes, deserializeNotes, setMeasures, setSubdivisionsByBeat, setNotes]);

  return {
    lastSavedAt,
    scoreTitle,
    setScoreTitle,
    currentScoreId,
    showScoreList,
    setShowScoreList,
    showSaveDialog,
    setShowSaveDialog,
    isSaving,
    handleCloudSave,
    handleCloudLoad,
    buildSavePayload,
    loadInitialScore,
  };
}
