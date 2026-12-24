// Generates the printable blank drum sheets in public/downloads/ (PDF, plus an
// SVG preview for the article page). The drum key uses the same staff positions
// as the editor (see lib/musicXml.ts).
//
//   npm run blank:sheets

import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { jsPDF } from "jspdf";

const outDir = path.join(process.cwd(), "public", "downloads");
const STAVES = 10;
const BARS = 4;
const MARGIN = 42;
const GAP = 6; // distance between staff lines

/** The few drawing operations a sheet needs, so PDF and SVG share one layout. */
type Canvas = {
  line(x1: number, y1: number, x2: number, y2: number, width: number): void;
  ellipse(x: number, y: number, rx: number, ry: number): void;
  text(value: string, x: number, y: number, size: number, center?: boolean): void;
};

// Position in half staff spaces below the top line.
const KEY: { label: string; pos: number; x?: boolean; open?: boolean }[] = [
  { label: "Crash", pos: -2, x: true },
  { label: "Hi-hat", pos: -1, x: true },
  { label: "Open HH", pos: -1, x: true, open: true },
  { label: "Ride", pos: 0, x: true },
  { label: "Tom 1", pos: 1 },
  { label: "Tom 2", pos: 2 },
  { label: "Snare", pos: 3 },
  { label: "X-stick", pos: 3, x: true },
  { label: "Floor tom", pos: 5 },
  { label: "Kick", pos: 7 },
  { label: "HH pedal", pos: 9, x: true },
];

function drawStaff(c: Canvas, left: number, right: number, top: number) {
  for (let i = 0; i < 5; i += 1) c.line(left, top + i * GAP, right, top + i * GAP, 0.5);
  // Percussion clef
  c.line(left + 8, top + GAP, left + 8, top + 3 * GAP, 2.4);
  c.line(left + 13, top + GAP, left + 13, top + 3 * GAP, 2.4);
}

function drawSheet(c: Canvas, width: number, height: number, bars: boolean) {
  const left = MARGIN;
  const right = width - MARGIN;

  c.text("Title", left, 46, 9);
  c.line(left + 26, 47, right - 110, 47, 0.5);
  c.text("Tempo", right - 98, 46, 9);
  c.line(right - 66, 47, right, 47, 0.5);

  const keyTop = 76;
  drawStaff(c, left, right, keyTop);
  const step = (right - left - 40) / KEY.length;
  KEY.forEach((item, index) => {
    const x = left + 40 + step * (index + 0.4);
    const y = keyTop + (item.pos * GAP) / 2;
    if (item.pos <= -2) c.line(x - 6, y, x + 6, y, 0.5);
    if (item.x) {
      c.line(x - 2.6, y - 2.6, x + 2.6, y + 2.6, 0.9);
      c.line(x - 2.6, y + 2.6, x + 2.6, y - 2.6, 0.9);
    } else {
      c.ellipse(x, y, 3.5, 2.6);
    }
    if (item.open) c.text("o", x, y - 6, 8, true);
    c.text(item.label, x, keyTop + 4 * GAP + 18, 7, true);
  });

  const first = 156;
  const last = height - 74;
  const spacing = (last - first) / (STAVES - 1);
  for (let i = 0; i < STAVES; i += 1) {
    const top = first + i * spacing;
    drawStaff(c, left, right, top);
    c.line(left, top, left, top + 4 * GAP, 0.7);
    c.line(right, top, right, top + 4 * GAP, 0.7);
    if (!bars) continue;
    // Leave room for the clef (and a time signature) before the first bar.
    const start = left + 24;
    for (let bar = 1; bar < BARS; bar += 1) {
      const x = start + ((right - start) / BARS) * bar;
      c.line(x, top, x, top + 4 * GAP, 0.7);
    }
  }
  c.text("drumscorelab.com", width / 2, height - 22, 7, true);
}

function pdf(format: "a4" | "letter", bars: boolean) {
  const doc = new jsPDF({ unit: "pt", format });
  doc.setProperties({ title: "Blank drum sheet music", creator: "Drum Score Lab" });
  // Fixed metadata, so rebuilding does not change the files.
  doc.setCreationDate(new Date("2026-12-24T00:00:00Z"));
  doc.setFileId("0".repeat(32));
  doc.setFont("helvetica");
  const canvas: Canvas = {
    line: (x1, y1, x2, y2, width) => {
      doc.setLineWidth(width);
      doc.line(x1, y1, x2, y2);
    },
    ellipse: (x, y, rx, ry) => void doc.ellipse(x, y, rx, ry, "F"),
    text: (value, x, y, size, center) => {
      doc.setFontSize(size);
      doc.text(value, x, y, center ? { align: "center" } : undefined);
    },
  };
  drawSheet(canvas, doc.internal.pageSize.getWidth(), doc.internal.pageSize.getHeight(), bars);
  return Buffer.from(doc.output("arraybuffer"));
}

function svg(width: number, height: number, bars: boolean) {
  const parts: string[] = [];
  const n = (value: number) => Number(value.toFixed(2));
  drawSheet(
    {
      line: (x1, y1, x2, y2, w) =>
        parts.push(`<path d="M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}" stroke-width="${w}"/>`),
      ellipse: (x, y, rx, ry) =>
        parts.push(`<ellipse cx="${n(x)}" cy="${n(y)}" rx="${rx}" ry="${ry}" fill="#000" stroke="none"/>`),
      text: (value, x, y, size, center) =>
        parts.push(
          `<text x="${n(x)}" y="${n(y)}" font-size="${size}" fill="#000" stroke="none"${center ? ' text-anchor="middle"' : ""}>${value}</text>`
        ),
    },
    width,
    height,
    bars
  );
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" font-family="Helvetica,Arial,sans-serif" stroke="#000"><rect width="100%" height="100%" fill="#fff" stroke="none"/>${parts.join("")}</svg>\n`;
}

mkdirSync(outDir, { recursive: true });
for (const format of ["a4", "letter"] as const) {
  writeFileSync(path.join(outDir, `blank-drum-sheet-4-bars-${format}.pdf`), pdf(format, true));
  writeFileSync(path.join(outDir, `blank-drum-sheet-plain-${format}.pdf`), pdf(format, false));
}
writeFileSync(path.join(outDir, "blank-drum-sheet-preview.svg"), svg(595, 842, true));
console.log("Wrote blank drum sheets to public/downloads/");
