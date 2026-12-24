"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Snapshot<N> = {
  notes: N;
  measures: number;
  subdivisionsByBeat: number[];
};

type Options<N> = Snapshot<N> & {
  setNotes: (notes: N) => void;
  setMeasures: (measures: number) => void;
  setSubdivisionsByBeat: (subdivisions: number[]) => void;
  /** Changes when a score is loaded or started fresh: history starts over. */
  resetKey: number;
};

const LIMIT = 100;
// One user action can update the state over a couple of renders (e.g. adding a
// measure, then fitting the divisions); changes this close together are one step.
const MERGE_MS = 120;

/** Undo / redo for the editor's score (notes, measures, divisions). */
export function useEditHistory<N>({
  notes,
  measures,
  subdivisionsByBeat,
  setNotes,
  setMeasures,
  setSubdivisionsByBeat,
  resetKey,
}: Options<N>) {
  const undoRef = useRef<Snapshot<N>[]>([]);
  const redoRef = useRef<Snapshot<N>[]>([]);
  const prevRef = useRef<Snapshot<N>>({ notes, measures, subdivisionsByBeat });
  const lastPushRef = useRef(0);
  const ignoreUntilRef = useRef(0);
  const [counts, setCounts] = useState({ undo: 0, redo: 0 });

  const syncCounts = useCallback(() => {
    setCounts({ undo: undoRef.current.length, redo: redoRef.current.length });
  }, []);

  // A load or a new score: forget the history, and do not record the load itself.
  useEffect(() => {
    undoRef.current = [];
    redoRef.current = [];
    ignoreUntilRef.current = Date.now() + 400;
    syncCounts();
  }, [resetKey, syncCounts]);

  // Record the state before each change.
  useEffect(() => {
    const prev = prevRef.current;
    const current = { notes, measures, subdivisionsByBeat };
    prevRef.current = current;
    if (prev.notes === notes && prev.measures === measures && prev.subdivisionsByBeat === subdivisionsByBeat) return;
    const now = Date.now();
    if (now < ignoreUntilRef.current) return;
    if (now - lastPushRef.current > MERGE_MS || undoRef.current.length === 0) {
      undoRef.current = [...undoRef.current, prev].slice(-LIMIT);
    }
    lastPushRef.current = now;
    redoRef.current = [];
    syncCounts();
  }, [notes, measures, subdivisionsByBeat, syncCounts]);

  const apply = useCallback(
    (snapshot: Snapshot<N>) => {
      // Our own state updates are not new edits.
      ignoreUntilRef.current = Date.now() + MERGE_MS;
      setMeasures(snapshot.measures);
      setSubdivisionsByBeat(snapshot.subdivisionsByBeat);
      setNotes(snapshot.notes);
    },
    [setMeasures, setNotes, setSubdivisionsByBeat]
  );

  const undo = useCallback(() => {
    const target = undoRef.current.at(-1);
    if (!target) return;
    undoRef.current = undoRef.current.slice(0, -1);
    redoRef.current = [...redoRef.current, prevRef.current];
    apply(target);
    syncCounts();
  }, [apply, syncCounts]);

  const redo = useCallback(() => {
    const target = redoRef.current.at(-1);
    if (!target) return;
    redoRef.current = redoRef.current.slice(0, -1);
    undoRef.current = [...undoRef.current, prevRef.current];
    apply(target);
    syncCounts();
  }, [apply, syncCounts]);

  // Cmd/Ctrl+Z, Shift+Cmd/Ctrl+Z, Ctrl+Y — not while typing in a field.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || event.altKey) return;
      const target = event.target;
      if (target instanceof Element && target.closest("input, textarea, select, [contenteditable='true']")) return;
      const key = event.key.toLowerCase();
      if (key === "z" && !event.shiftKey) {
        event.preventDefault();
        undo();
      } else if ((key === "z" && event.shiftKey) || key === "y") {
        event.preventDefault();
        redo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [undo, redo]);

  return { undo, redo, canUndo: counts.undo > 0, canRedo: counts.redo > 0 };
}
