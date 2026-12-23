import { drumKit } from "@/lib/drumKit";

type Pitch = { step: string; octave: number };

export type NoteType = "normal" | "ghost" | "accent" | "flam";

export type NoteData = {
  duration: number;
  type: NoteType;
};

type MusicXmlInput = {
  measures: number;
  beatsPerMeasure: number;
  ticksPerBeat: number;
  notes: Map<string, NoteData>;
  subdivisionsByBeat?: number[];
};

const rowPitchMap: Pitch[] = [
  { step: "G", octave: 5 }, // above line 5
  { step: "F", octave: 5 }, // line 5
  { step: "E", octave: 5 }, // space 4
  { step: "D", octave: 5 }, // line 4
  { step: "C", octave: 5 }, // space 3
  { step: "B", octave: 4 }, // line 3
  { step: "A", octave: 4 }, // space 2
  { step: "G", octave: 4 }, // line 2
  { step: "F", octave: 4 }, // space 1
  { step: "E", octave: 4 }, // line 1
  { step: "D", octave: 4 }, // below line 1
];

// Cymbals get their own staff position so they can be told apart
// (standard drum-set notation: crash on a ledger line above the staff,
// ride on the top line, hi-hat in the space above it).
const instrumentPitchOverride: Record<string, Pitch> = {
  crash: { step: "A", octave: 5 },
  ride: { step: "F", octave: 5 },
};

const pitchFor = (instrument: { id: string; staffRow: number }): Pitch =>
  instrumentPitchOverride[instrument.id] ?? rowPitchMap[instrument.staffRow] ?? rowPitchMap[4];

const midiUnpitched: Record<string, number> = {
  crash: 49,
  ride: 51,
  hihat: 42,
  "open-hihat": 46,
  "hh-pedal": 44,
  tom1: 48,
  tom2: 45,
  tom3: 43,
  snare: 38,
  "cross-stick": 37,
  kick: 36,
};

const escapeXml = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");

const makeKey = (row: number, col: number) => `${row}:${col}`;

const parseKey = (key: string) => {
  const [rowStr, tickStr] = key.split(":");
  const row = Number(rowStr);
  const tick = Number(tickStr);
  if (Number.isNaN(row) || Number.isNaN(tick)) return null;
  return { row, tick };
};

type NoteValue = { type: string; dots: number };

// Note values for one beat split into duple slots, measured in 32nds.
const dupleValues: Record<number, NoteValue> = {
  1: { type: "32nd", dots: 0 },
  2: { type: "16th", dots: 0 },
  3: { type: "16th", dots: 1 },
  4: { type: "eighth", dots: 0 },
  6: { type: "eighth", dots: 1 },
  8: { type: "quarter", dots: 0 },
};

// Note values inside a tuplet beat, measured in slots of that beat.
const tupletValues: Record<number, Record<number, NoteValue>> = {
  3: {
    1: { type: "eighth", dots: 0 },
    2: { type: "quarter", dots: 0 },
  },
  6: {
    1: { type: "16th", dots: 0 },
    2: { type: "eighth", dots: 0 },
    3: { type: "eighth", dots: 1 },
    4: { type: "quarter", dots: 0 },
  },
};

const tupletRatio: Record<number, { actual: number; normal: number }> = {
  3: { actual: 3, normal: 2 },
  6: { actual: 6, normal: 4 },
};

const isTupletDivision = (division: number) => division in tupletRatio;

/** The written value of `slots` slots in a beat split into `division`. */
const noteValueFor = (division: number, slots: number): NoteValue | null => {
  if (slots === division) return { type: "quarter", dots: 0 };
  if (isTupletDivision(division)) return tupletValues[division]?.[slots] ?? null;
  const thirtySeconds = slots * (8 / division);
  return dupleValues[thirtySeconds] ?? null;
};

/** Split `slots` into lengths that each have a written value, longest first. */
const splitSlots = (division: number, slots: number) => {
  const parts: number[] = [];
  let remaining = slots;
  while (remaining > 0) {
    let length = remaining;
    while (length > 1 && !noteValueFor(division, length)) length -= 1;
    parts.push(length);
    remaining -= length;
  }
  return parts;
};

const beamCount = (type: string) =>
  type === "32nd" ? 3 : type === "16th" ? 2 : type === "eighth" ? 1 : 0;

const supportedDivisions = [2, 3, 4, 6, 8];

/**
 * Pick the division used to write a beat. Uses the editor's division when the
 * notes sit on its grid, then simplifies a sextuplet that only uses every
 * other (or every third) slot into a triplet (or eighths).
 */
const resolveDivision = (
  requested: number | undefined,
  offsets: number[],
  ticksPerBeat: number
) => {
  const fits = (division: number) =>
    ticksPerBeat % division === 0 &&
    offsets.every((offset) => offset % (ticksPerBeat / division) === 0);
  let division =
    requested && supportedDivisions.includes(requested) && fits(requested)
      ? requested
      : ([4, 3, 8, 6].find(fits) ?? 8);
  if (division === 6 && fits(2)) division = 2;
  else if (division === 6 && fits(3)) division = 3;
  return division;
};

type BeatEvent = {
  slot: number;
  length: number;
  ticks: number[] | null; // null for a rest
};

const buildBeatXml = ({
  beatStartTick,
  ticksPerBeat,
  requestedDivision,
  notes,
}: {
  beatStartTick: number;
  ticksPerBeat: number;
  requestedDivision: number | undefined;
  notes: Map<string, NoteData>;
}): string[] => {
  const beatEndTick = beatStartTick + ticksPerBeat;
  const onsetTicks = new Set<number>();
  notes.forEach((_, key) => {
    const parsedKey = parseKey(key);
    if (parsedKey && parsedKey.tick >= beatStartTick && parsedKey.tick < beatEndTick) {
      onsetTicks.add(parsedKey.tick);
    }
  });
  const offsets = [...onsetTicks].map((tick) => tick - beatStartTick);
  const division = resolveDivision(requestedDivision, offsets, ticksPerBeat);
  const step = ticksPerBeat / division;

  // Group onsets by slot; a tick off the grid is drawn at the nearest slot.
  const ticksBySlot = new Map<number, number[]>();
  [...onsetTicks].sort((a, b) => a - b).forEach((tick) => {
    const slot = Math.min(
      division - 1,
      Math.round((tick - beatStartTick) / step)
    );
    ticksBySlot.set(slot, [...(ticksBySlot.get(slot) ?? []), tick]);
  });
  const slots = [...ticksBySlot.keys()].sort((a, b) => a - b);

  // Events: each onset lasts until the next onset or the end of the beat.
  const events: BeatEvent[] = [];
  const pushRest = (from: number, to: number) => {
    let cursor = from;
    splitSlots(division, to - from).forEach((length) => {
      events.push({ slot: cursor, length, ticks: null });
      cursor += length;
    });
  };
  if (slots.length === 0) {
    pushRest(0, division);
  } else {
    if (slots[0] > 0) pushRest(0, slots[0]);
    slots.forEach((slot, index) => {
      const next = slots[index + 1] ?? division;
      const [noteLength, ...restLengths] = splitSlots(division, next - slot);
      events.push({ slot, length: noteLength, ticks: ticksBySlot.get(slot)! });
      let cursor = slot + noteLength;
      restLengths.forEach((length) => {
        events.push({ slot: cursor, length, ticks: null });
        cursor += length;
      });
    });
  }

  const inTuplet = isTupletDivision(division) && events.length > 1;
  const ratio = tupletRatio[division];

  // Beams join neighbouring notes in the beat; rests break them.
  const values = events.map((event) => noteValueFor(division, event.length)!);
  const beams = events.map(() => [] as string[]);
  let runStart = -1;
  const closeRun = (runEnd: number) => {
    if (runStart < 0) return;
    if (runEnd > runStart) {
      for (let level = 1; level <= 3; level += 1) {
        for (let i = runStart; i <= runEnd; i += 1) {
          if (beamCount(values[i].type) < level) continue;
          if (level === 1) {
            beams[i].push(
              i === runStart ? "begin" : i === runEnd ? "end" : "continue"
            );
            continue;
          }
          const prev = i > runStart && beamCount(values[i - 1].type) >= level;
          const next = i < runEnd && beamCount(values[i + 1].type) >= level;
          beams[i].push(
            prev && next
              ? "continue"
              : next
                ? "begin"
                : prev
                  ? "end"
                  : i === runStart
                    ? "forward hook"
                    : "backward hook"
          );
        }
      }
    }
    runStart = -1;
  };
  events.forEach((event, index) => {
    const beamable = event.ticks !== null && beamCount(values[index].type) > 0;
    if (beamable) {
      if (runStart < 0) runStart = index;
    } else {
      closeRun(index - 1);
    }
  });
  closeRun(events.length - 1);

  const xml: string[] = [];
  events.forEach((event, index) => {
    const value = values[index];
    const duration = event.length * step;
    const dots = "<dot/>".repeat(value.dots);
    const timeModification = inTuplet
      ? `<time-modification><actual-notes>${ratio.actual}</actual-notes><normal-notes>${ratio.normal}</normal-notes></time-modification>`
      : "";
    const tupletParts: string[] = [];
    if (inTuplet && index === 0) {
      tupletParts.push(`<tuplet type="start" bracket="yes" number="1"/>`);
    }
    if (inTuplet && index === events.length - 1) {
      tupletParts.push(`<tuplet type="stop" bracket="yes" number="1"/>`);
    }

    if (event.ticks === null) {
      const notations = tupletParts.length
        ? `<notations>${tupletParts.join("")}</notations>`
        : "";
      xml.push(`
        <note>
          <rest />
          <duration>${duration}</duration>
          <voice>1</voice>
          <type>${value.type}</type>
          ${dots}
          ${timeModification}
          ${notations}
        </note>`);
      return;
    }

    const eventTicks = event.ticks;
    const noteAt = (row: number) =>
      eventTicks
        .map((tick) => notes.get(makeKey(row, tick)))
        .find((note) => note !== undefined);
    const activeInstruments = drumKit.filter(
      (instrument) => noteAt(instrument.gridRow) !== undefined
    );
    const flamInstruments = activeInstruments.filter(
      (instrument) => noteAt(instrument.gridRow)?.type === "flam"
    );
    const nonFlamInstruments = activeInstruments.filter(
      (instrument) => noteAt(instrument.gridRow)?.type !== "flam"
    );

    // Grace notes for flams come first.
    flamInstruments.forEach((instrument, flamIndex) => {
      const pitch = pitchFor(instrument);
      const noteHead = instrument.noteHead === "x" ? "<notehead>x</notehead>" : "";
      xml.push(`
        <note>
          ${flamIndex > 0 ? "<chord/>" : ""}
          <grace slash="yes"/>
          <unpitched>
            <display-step>${pitch.step}</display-step>
            <display-octave>${pitch.octave}</display-octave>
          </unpitched>
          <instrument id="P1-${instrument.id}" />
          <voice>1</voice>
          <type>eighth</type>
          <stem>up</stem>
          ${noteHead}
          <staff>1</staff>
        </note>`);
    });

    [...flamInstruments, ...nonFlamInstruments].forEach((instrument, chordIndex) => {
      const noteData = noteAt(instrument.gridRow);
      const pitch = pitchFor(instrument);
      const isGhost = noteData?.type === "ghost";
      let noteHead = "";
      if (instrument.noteHead === "x") {
        noteHead = isGhost
          ? '<notehead parentheses="yes">x</notehead>'
          : "<notehead>x</notehead>";
      } else if (isGhost) {
        noteHead = '<notehead parentheses="yes">normal</notehead>';
      }
      const beamTag =
        chordIndex === 0
          ? beams[index]
              .map((state, level) => `<beam number="${level + 1}">${state}</beam>`)
              .join("")
          : "";
      const notationParts = chordIndex === 0 ? [...tupletParts] : [];
      if (noteData?.type === "accent") {
        notationParts.push("<articulations><accent/></articulations>");
      }
      // Open hi-hat: the usual small "o" above the note.
      if (instrument.id === "open-hihat") {
        notationParts.push("<technical><open-string/></technical>");
      }
      const notationTag = notationParts.length
        ? `<notations>${notationParts.join("")}</notations>`
        : "";
      xml.push(`
        <note>
          ${chordIndex > 0 ? "<chord/>" : ""}
          <unpitched>
            <display-step>${pitch.step}</display-step>
            <display-octave>${pitch.octave}</display-octave>
          </unpitched>
          <duration>${duration}</duration>
          <instrument id="P1-${instrument.id}" />
          <voice>1</voice>
          <type>${value.type}</type>
          ${dots}
          ${timeModification}
          <stem>up</stem>
          ${noteHead}
          <staff>1</staff>
          ${beamTag}
          ${notationTag}
        </note>`);
    });
  });
  return xml;
};

export const buildMusicXml = ({
  measures,
  beatsPerMeasure,
  ticksPerBeat,
  notes,
  subdivisionsByBeat,
}: MusicXmlInput) => {
  const divisions = ticksPerBeat;
  const measureTicks = beatsPerMeasure * ticksPerBeat;

  const scoreInstruments = drumKit
    .map((instrument) => {
      const instrumentId = `P1-${instrument.id}`;
      const midi = midiUnpitched[instrument.id] ?? 35;
      return `
      <score-instrument id="${instrumentId}">
        <instrument-name>${escapeXml(instrument.label)}</instrument-name>
      </score-instrument>
      <midi-instrument id="${instrumentId}">
        <midi-channel>10</midi-channel>
        <midi-unpitched>${midi}</midi-unpitched>
        <midi-program>1</midi-program>
      </midi-instrument>`;
    })
    .join("");

  const measuresXml: string[] = [];

  for (let measureIndex = 0; measureIndex < measures; measureIndex += 1) {
    const measureOffsetTicks = measureIndex * measureTicks;
    const measureEndTick = measureOffsetTicks + measureTicks;
    const notesXml: string[] = [];

    const measureHasNotes = Array.from(notes.keys()).some((key) => {
      const parsedKey = parseKey(key);
      return (
        !!parsedKey &&
        parsedKey.tick >= measureOffsetTicks &&
        parsedKey.tick < measureEndTick
      );
    });

    if (!measureHasNotes) {
      notesXml.push(`
        <note>
          <rest measure="yes"/>
          <duration>${measureTicks}</duration>
          <voice>1</voice>
          <type>whole</type>
        </note>`);
    } else {
      for (let beatIndex = 0; beatIndex < beatsPerMeasure; beatIndex += 1) {
        const globalBeatIndex = measureIndex * beatsPerMeasure + beatIndex;
        const beatStartTick = measureOffsetTicks + beatIndex * ticksPerBeat;
        notesXml.push(
          ...buildBeatXml({
            beatStartTick,
            ticksPerBeat,
            requestedDivision: subdivisionsByBeat?.[globalBeatIndex],
            notes,
          })
        );
      }
    }

    const attributes =
      measureIndex === 0
        ? `
      <attributes>
        <divisions>${divisions}</divisions>
        <key><fifths>0</fifths></key>
        <time>
          <beats>${beatsPerMeasure}</beats>
          <beat-type>4</beat-type>
        </time>
        <clef>
          <sign>percussion</sign>
          <line>2</line>
        </clef>
        <staff-details>
          <staff-lines>5</staff-lines>
        </staff-details>
      </attributes>`
        : "";

    measuresXml.push(`
    <measure number="${measureIndex + 1}">
      ${attributes}
      ${notesXml.join("")}
    </measure>`);
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE score-partwise PUBLIC "-//Recordare//DTD MusicXML 3.1 Partwise//EN" "http://www.musicxml.org/dtds/partwise.dtd">
<score-partwise version="3.1">
  <part-list>
    <score-part id="P1">
      <part-name print-object="no">Drumset</part-name>
      ${scoreInstruments}
    </score-part>
  </part-list>
  <part id="P1">
    ${measuresXml.join("")}
  </part>
</score-partwise>`;
};
