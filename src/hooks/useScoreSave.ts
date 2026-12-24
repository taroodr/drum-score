"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { track } from "@/lib/analytics";
import { useAuth } from "@/components/AuthProvider";
import { useLanguage } from "@/components/LanguageProvider";
import {
  createPublicId,
  saveScore,
  setScoreVisibility,
  type CloudScore,
  type SavedGrid as CloudSavedGrid,
} from "@/lib/firestore";
import type { NoteType } from "@/components/DrumGrid";
import { sanitizeTags } from "@/lib/tags";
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

/** The cloud score being edited (null = a new, unsaved score). */
export type CurrentScore = {
  id: string;
  title: string;
  isPublic: boolean;
  publicId: string | null;
  authorNameVisible: boolean;
  tags: string[];
};

export type SaveDetails = {
  /** new: first save; copy: save as a new score; details: rename / change visibility. */
  mode: "new" | "copy" | "details";
  title: string;
  isPublic: boolean;
  authorNameVisible: boolean;
  tags: string[];
};

interface UseScoreSaveReturn {
  lastSavedAt: { key: string; detail?: string } | null;
  currentScore: CurrentScore | null;
  isDirty: boolean;
  /** Bumped after each successful save, for a short "saved" mark. */
  savedTick: number;
  /** Bumped when a score is loaded or started fresh (resets undo history). */
  loadTick: number;
  showScoreList: boolean;
  setShowScoreList: (show: boolean) => void;
  isSaving: boolean;
  overwrite: () => Promise<boolean>;
  saveWithDetails: (details: SaveDetails) => Promise<boolean>;
  newScore: () => void;
  handleCloudLoad: (score: CloudScore) => void;
  /** Keep the current score's visibility in step when it changes elsewhere. */
  syncCurrentScore: (score: CloudScore) => void;
  /** The current score was deleted: keep editing it as a new, unsaved score. */
  forgetCurrentScore: (scoreId: string) => void;
  buildSavePayload: () => SavedGrid;
  loadInitialScore: () => void;
}

/** Order-independent snapshot of the score, to tell whether it changed since the last save. */
const snapshotOf = (payload: SavedGrid) =>
  JSON.stringify({
    ...payload,
    notes: [...(payload.notes as { row: number; tick: number }[])].sort(
      (a, b) => a.row - b.row || a.tick - b.tick
    ),
  });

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
  const [currentScore, setCurrentScore] = useState<CurrentScore | null>(null);
  const [showScoreList, setShowScoreList] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [savedTick, setSavedTick] = useState(0);
  const [loadTick, setLoadTick] = useState(0);
  const [baseline, setBaseline] = useState<string | null>(null);
  // Set when a score is loaded: the next rendered state becomes the baseline.
  const resetBaselineRef = useRef(true);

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

  const snapshot = useMemo(() => snapshotOf(buildSavePayload()), [buildSavePayload]);

  // After a load, the editor may still adjust the state for a render or two
  // (e.g. fitting divisions to the measures), so take the baseline once it settles.
  const snapshotRef = useRef(snapshot);
  snapshotRef.current = snapshot;
  useEffect(() => {
    if (!resetBaselineRef.current) return;
    resetBaselineRef.current = false;
    // Not cleared when the snapshot changes again: it reads the latest one.
    window.setTimeout(() => setBaseline(snapshotRef.current), 120);
  }, [snapshot]);

  const isDirty = baseline !== null && snapshot !== baseline;

  const markSaved = useCallback(() => {
    setBaseline(snapshot);
    setSavedTick((n) => n + 1);
    // The score now lives in the cloud; drop the old in-browser copy.
    window.localStorage.removeItem(LEGACY_LOCAL_SAVE_KEY);
  }, [snapshot]);

  const overwrite = useCallback(async () => {
    if (!user || !currentScore) return false;
    setIsSaving(true);
    try {
      const payload = buildSavePayload();
      const id = await saveScore(user.uid, currentScore.title, payload as CloudSavedGrid, currentScore.id);
      if (!id) {
        setLastSavedAt({ key: "status.cloud.saveFailed" });
        return false;
      }
      track("save_cloud", { measures: payload.measures, mode: "overwrite", public: currentScore.isPublic });
      markSaved();
      setLastSavedAt({ key: "status.cloud.overwritten", detail: currentScore.title });
      return true;
    } finally {
      setIsSaving(false);
    }
  }, [user, currentScore, buildSavePayload, markSaved]);

  const saveWithDetails = useCallback(
    async ({ mode, title: rawTitle, isPublic, authorNameVisible, tags }: SaveDetails) => {
      if (!user) return false;
      const title = rawTitle.trim() || t("cloud.untitled");
      const targetId = mode === "details" ? currentScore?.id : undefined;
      setIsSaving(true);
      try {
        const payload = buildSavePayload();
        const id = await saveScore(user.uid, title, payload as CloudSavedGrid, targetId, tags);
        if (!id) {
          setLastSavedAt({ key: "status.cloud.saveFailed" });
          return false;
        }
        const wasPublic = mode === "details" ? !!currentScore?.isPublic : false;
        const wasAuthorVisible = mode === "details" ? !!currentScore?.authorNameVisible : false;
        let publicNow = wasPublic;
        let authorNow = wasAuthorVisible;
        if (isPublic !== wasPublic || (isPublic && authorNameVisible !== wasAuthorVisible)) {
          const ok = await setScoreVisibility(user.uid, id, {
            isPublic,
            authorNameVisible: isPublic && authorNameVisible,
            authorDisplayName: user.displayName,
            authorAvatarUrl: user.photoURL,
          });
          if (ok) {
            publicNow = isPublic;
            authorNow = isPublic && authorNameVisible;
          } else {
            setLastSavedAt({ key: "status.cloud.visibilityFailed" });
          }
        }
        track("save_cloud", { measures: payload.measures, mode, public: publicNow, tags: tags.length });
        setCurrentScore({
          id,
          title,
          isPublic: publicNow,
          publicId: publicNow ? createPublicId(user.uid, id) : null,
          authorNameVisible: authorNow,
          tags: sanitizeTags(tags),
        });
        markSaved();
        if (publicNow === isPublic) {
          setLastSavedAt({ key: publicNow ? "status.cloud.published" : "status.cloud.saved", detail: title });
        }
        return true;
      } finally {
        setIsSaving(false);
      }
    },
    [user, t, currentScore, buildSavePayload, markSaved]
  );

  const syncCurrentScore = useCallback((score: CloudScore) => {
    setCurrentScore((prev) =>
      prev && prev.id === score.id
        ? { ...prev, isPublic: score.isPublic, publicId: score.publicId, authorNameVisible: score.authorNameVisible }
        : prev
    );
  }, []);

  const forgetCurrentScore = useCallback((scoreId: string) => {
    setCurrentScore((prev) => {
      if (!prev || prev.id !== scoreId) return prev;
      // What is on screen is no longer saved anywhere.
      setBaseline("");
      return null;
    });
  }, []);

  /** Start a fresh, unsaved score. */
  const newScore = useCallback(() => {
    const defaultMeasures = 2;
    setMeasures(defaultMeasures);
    setSubdivisionsByBeat(Array.from({ length: defaultMeasures * beatsPerMeasure }, () => 4));
    setNotes(createDefaultNotes(defaultMeasures));
    setCurrentScore(null);
    resetBaselineRef.current = true;
    setLoadTick((n) => n + 1);
    setLastSavedAt({ key: "status.cloud.newScore" });
  }, [beatsPerMeasure, createDefaultNotes, setMeasures, setNotes, setSubdivisionsByBeat]);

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
    setCurrentScore({
      id: score.id,
      title: score.title,
      isPublic: score.isPublic,
      publicId: score.publicId,
      authorNameVisible: score.authorNameVisible,
      tags: score.tags ?? [],
    });
    resetBaselineRef.current = true;
    setLoadTick((n) => n + 1);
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
    resetBaselineRef.current = true;
    setLoadTick((n) => n + 1);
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
        setCurrentScore({
          id: fromCloud.id,
          title: fromCloud.title,
          isPublic: !!fromCloud.isPublic,
          publicId: fromCloud.publicId ?? null,
          authorNameVisible: !!fromCloud.authorNameVisible,
          tags: sanitizeTags(fromCloud.tags),
        });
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
    currentScore,
    isDirty,
    savedTick,
    loadTick,
    showScoreList,
    setShowScoreList,
    isSaving,
    overwrite,
    saveWithDetails,
    newScore,
    handleCloudLoad,
    syncCurrentScore,
    forgetCurrentScore,
    buildSavePayload,
    loadInitialScore,
  };
}
