"use client";

import { useCallback, useRef, useState, useEffect } from "react";
import {
  CHOKE_FADE,
  chokesOpenHat,
  createDrumBus,
  createDrummer,
  loadDrumSamples,
  midiToVoice,
  type LoadedSample,
} from "@/lib/drumSamples";
import { parseMidiNotesFromMusicXml } from "@/lib/midi";
import {
  GROOVE_MAX_MS,
  GROOVE_MIN_MS,
  grooveGroupOfMidi,
  grooveOffsetSeconds,
  type GrooveOffsets,
} from "@/lib/groove";

// Notes are scheduled a little ahead of time instead of all at once, so a
// change of feel during playback applies to every note not yet scheduled.
// The lookahead (minus one interval) must exceed the widest gap between two
// groups' offsets (GROOVE_MAX_MS - GROOVE_MIN_MS = 90 ms) plus the lead of a
// flam's grace note (30 ms), since notes are taken in grid order.
const LOOKAHEAD_SECONDS = 0.18;
// Background tabs throttle timers to ~1 s: schedule further ahead there.
const HIDDEN_LOOKAHEAD_SECONDS = 1.5;
const SCHEDULER_INTERVAL_MS = 25;
// Stopping fades the ringing drums out instead of cutting them with a click.
const STOP_FADE_SECONDS = 0.05;

type TickToPixelFn = (tick: number) => number;

interface UseAudioPlaybackOptions {
  bpm: number;
  measures: number;
  beatsPerMeasure: number;
  ticksPerBeat: number;
  musicXml: string;
  /** Per-instrument timing offsets (ms) for a laid-back / pushed feel. */
  groove: GrooveOffsets;
  tickToPixelXRef: React.RefObject<TickToPixelFn>;
  staffGridRef: React.RefObject<HTMLDivElement | null>;
  cursorRef: React.RefObject<HTMLDivElement | null>;
}

interface UseAudioPlaybackReturn {
  isPlaying: boolean;
  playMidi: () => Promise<void>;
  stopPlayback: () => void;
  exportStatus: { key: string; detail?: string } | null;
  setExportStatus: React.Dispatch<React.SetStateAction<{ key: string; detail?: string } | null>>;
}

export function useAudioPlayback({
  bpm,
  measures,
  beatsPerMeasure,
  ticksPerBeat,
  musicXml,
  groove,
  tickToPixelXRef,
  staffGridRef,
  cursorRef,
}: UseAudioPlaybackOptions): UseAudioPlaybackReturn {
  const [isPlaying, setIsPlaying] = useState(false);
  const [exportStatus, setExportStatus] = useState<{ key: string; detail?: string } | null>(null);

  const audioContextRef = useRef<AudioContext | null>(null);
  const sampleBuffersRef = useRef<Map<string, LoadedSample> | null>(null);
  const sampleLoadingRef = useRef<Promise<Map<string, LoadedSample>> | null>(null);
  const playbackSourcesRef = useRef(new Set<AudioBufferSourceNode>());
  const playbackBusRef = useRef<GainNode | null>(null);
  const playbackTimeoutsRef = useRef<number[]>([]);
  const rafIdRef = useRef(0);
  const schedulerRef = useRef(0);
  // Latest feel, read by the scheduler while playing.
  const grooveRef = useRef(groove);
  useEffect(() => {
    grooveRef.current = groove;
  }, [groove]);

  useEffect(() => {
    return () => {
      cancelAnimationFrame(rafIdRef.current);
    };
  }, []);

  const ensureSamplesLoaded = async (context: AudioContext) => {
    if (sampleBuffersRef.current) return sampleBuffersRef.current;
    if (!sampleLoadingRef.current) {
      sampleLoadingRef.current = loadDrumSamples(context);
    }
    try {
      const buffers = await sampleLoadingRef.current;
      sampleBuffersRef.current = buffers;
      return buffers;
    } catch (error) {
      sampleLoadingRef.current = null;
      throw error;
    }
  };

  const stopCursorAnimation = useCallback(() => {
    cancelAnimationFrame(rafIdRef.current);
    rafIdRef.current = 0;
    if (cursorRef.current) {
      cursorRef.current.style.display = "none";
    }
    setIsPlaying(false);
  }, [cursorRef]);

  const startCursorAnimation = useCallback(
    (
      context: AudioContext,
      startAt: number,
      totalTicks: number,
      secondsPerTick: number
    ) => {
      setIsPlaying(true);
      if (cursorRef.current) {
        cursorRef.current.style.display = "block";
        cursorRef.current.style.transform = "translateX(0px)";
      }
      const animate = () => {
        const elapsed = context.currentTime - startAt;
        const currentTick = elapsed / secondsPerTick;
        if (currentTick >= totalTicks) {
          stopCursorAnimation();
          return;
        }
        const pixelX = tickToPixelXRef.current(currentTick);
        if (cursorRef.current) {
          cursorRef.current.style.transform = `translateX(${pixelX}px)`;
        }
        if (staffGridRef.current) {
          const scrollLeft = staffGridRef.current.scrollLeft;
          const viewWidth = staffGridRef.current.clientWidth;
          if (pixelX > scrollLeft + viewWidth - 20 || pixelX < scrollLeft) {
            staffGridRef.current.scrollLeft = pixelX - 20;
          }
        }
        rafIdRef.current = requestAnimationFrame(animate);
      };
      rafIdRef.current = requestAnimationFrame(animate);
    },
    [cursorRef, staffGridRef, tickToPixelXRef, stopCursorAnimation]
  );

  const stopPlayback = useCallback(() => {
    stopCursorAnimation();
    const bus = playbackBusRef.current;
    if (bus) {
      const now = bus.context.currentTime;
      bus.gain.setValueAtTime(1, now);
      bus.gain.linearRampToValueAtTime(0, now + STOP_FADE_SECONDS);
      playbackSourcesRef.current.forEach((source) => source.stop(now + STOP_FADE_SECONDS));
      playbackBusRef.current = null;
    }
    playbackSourcesRef.current = new Set();
    window.clearInterval(schedulerRef.current);
    schedulerRef.current = 0;
    playbackTimeoutsRef.current.forEach((timer) => window.clearTimeout(timer));
    playbackTimeoutsRef.current = [];
    setExportStatus(null);
  }, [stopCursorAnimation]);

  const playMidi = useCallback(async () => {
    setExportStatus({ key: "status.playing" });
    try {
      stopPlayback();
      const { divisions, notes } = parseMidiNotesFromMusicXml(musicXml);
      if (!notes.length) {
        setExportStatus({ key: "status.playing.noNotes" });
        return;
      }

      const context =
        audioContextRef.current ??
        new AudioContext({
          latencyHint: "interactive",
        });
      audioContextRef.current = context;
      if (context.state === "suspended") {
        await context.resume();
      }

      setExportStatus({ key: "status.playing.loading" });
      const samples = await ensureSamplesLoaded(context);

      // Leave room for notes pushed ahead of the beat (up to GROOVE_MIN_MS).
      const startAt = context.currentTime + 0.05 - GROOVE_MIN_MS / 1000;
      const secondsPerQuarter = 60 / bpm;
      const secondsPerTick = secondsPerQuarter / divisions;

      const queue = [...notes].sort((a, b) => a.startTick - b.startTick);
      let next = 0;
      const bus = createDrumBus(context);
      playbackBusRef.current = bus;
      const sources = playbackSourcesRef.current;
      const drummer = createDrummer();
      let openHat: { gain: GainNode; level: number; startTime: number }[] = [];
      const scheduleAhead = () => {
        const horizon =
          context.currentTime + (document.hidden ? HIDDEN_LOOKAHEAD_SECONDS : LOOKAHEAD_SECONDS);
        const groove = grooveRef.current;
        while (next < queue.length) {
          const note = queue[next];
          const offset = grooveOffsetSeconds(groove, grooveGroupOfMidi(note.midi));
          const gridTime = startAt + note.startTick * secondsPerTick;
          if (gridTime + offset > horizon) break;
          next++;
          const voice = midiToVoice(note.midi);
          if (!voice) continue;
          const time = gridTime + offset;
          if (chokesOpenHat(voice)) {
            // Closing the hi-hat stops an open one that is still ringing.
            openHat = openHat.filter(({ gain, level, startTime }) => {
              if (startTime >= time - 0.001) return true;
              const chokeAt = Math.max(context.currentTime, time);
              gain.gain.setValueAtTime(level, chokeAt);
              gain.gain.linearRampToValueAtTime(0, chokeAt + CHOKE_FADE);
              return false;
            });
          }
          // Every hit rings out naturally: a drum ignores the note's length.
          for (const hit of drummer(voice, note.type)) {
            const sample = samples.get(hit.file);
            if (!sample) continue;
            const startTime = Math.max(context.currentTime, time + hit.delay);
            const source = context.createBufferSource();
            source.buffer = sample.buffer;
            const gain = context.createGain();
            gain.gain.value = hit.gain;
            source.connect(gain).connect(bus);
            source.onended = () => {
              sources.delete(source);
              gain.disconnect();
            };
            source.start(startTime, sample.offset);
            sources.add(source);
            if (voice === "open-hihat") openHat.push({ gain, level: hit.gain, startTime });
          }
        }
        if (next >= queue.length) {
          window.clearInterval(schedulerRef.current);
          schedulerRef.current = 0;
        }
      };
      scheduleAhead();
      schedulerRef.current = window.setInterval(scheduleAhead, SCHEDULER_INTERVAL_MS);

      const totalGridTicks = measures * beatsPerMeasure * ticksPerBeat;
      const secondsPerGridTick = secondsPerQuarter / ticksPerBeat;
      startCursorAnimation(context, startAt, totalGridTicks, secondsPerGridTick);

      // Latest possible end, whatever feel is chosen while playing.
      const lastEnd =
        Math.max(...notes.map((note) => startAt + (note.startTick + note.duration) * secondsPerTick)) +
        GROOVE_MAX_MS / 1000;
      setExportStatus({ key: "status.playing" });
      const timer = window.setTimeout(() => {
        stopCursorAnimation();
        setExportStatus({ key: "status.playing.finished" });
        playbackTimeoutsRef.current = playbackTimeoutsRef.current.filter(
          (id) => id !== timer
        );
      }, Math.max(0, (lastEnd - context.currentTime) * 1000) + 50);
      playbackTimeoutsRef.current.push(timer);
    } catch (error) {
      console.error(error);
      setExportStatus({ key: "status.playing.failed" });
    }
  }, [
    bpm,
    measures,
    beatsPerMeasure,
    ticksPerBeat,
    musicXml,
    stopPlayback,
    startCursorAnimation,
    stopCursorAnimation,
  ]);

  return {
    isPlaying,
    playMidi,
    stopPlayback,
    exportStatus,
    setExportStatus,
  };
}
