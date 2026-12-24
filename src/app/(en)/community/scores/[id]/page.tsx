import type { Metadata } from "next";
import { isOfficialOwner, officialBadgeLabel } from "@/lib/official";
import JsonLd from "@/components/JsonLd";
import TagChips from "@/components/TagChips";
import { scoreSchema, breadcrumbList } from "@/lib/structuredData";
import { notFound } from "next/navigation";
import { pageSeo } from "@/lib/locales";
import { getPublicScoreServer } from "@/lib/firestorePublicServer";
import CopyScoreToEditorButton from "@/components/CopyScoreToEditorButton";
import VerovioViewer from "@/components/VerovioViewerClient";
import { buildMusicXml, type NoteType } from "@/lib/musicXml";
import {
  TICKS_PER_BEAT,
  divisionsPerBeat,
  upgradeSavedGrid,
  type SavedScoreData,
} from "@/lib/scoreData";
import { scoreDescriptionText, scoreFacts } from "@/lib/scoreSummary";

type PageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const resolved = await params;
  const score = await getPublicScoreServer(resolved.id);
  if (!score) return {};

  const title = `${score.title} | Community Drum Score`;
  const description = scoreDescriptionText(score, "en");

  return {
    title,
    description,
    ...pageSeo("en", `/community/scores/${resolved.id}`),
  };
}

export default async function CommunityScoreDetailPage({ params }: PageProps) {
  const resolved = await params;
  const score = await getPublicScoreServer(resolved.id);
  if (!score) notFound();
  const textLang = "en";
  const scoreDescription = scoreDescriptionText(score, textLang);
  const facts = scoreFacts(score, textLang);

  const data = upgradeSavedGrid(score.data as SavedScoreData);
  const notesMap = new Map<string, { duration: number; type: NoteType }>();
  data.notes.forEach((note) => {
    if (typeof note !== "object" || note === null) return;
    if (
      typeof note.row === "number" &&
      typeof note.tick === "number" &&
      typeof note.duration === "number"
    ) {
      notesMap.set(`${note.row}:${note.tick}`, {
        duration: note.duration,
        type: (note.type as NoteType) || "normal",
      });
    }
  });
  const musicXml = buildMusicXml({
    measures: data.measures,
    beatsPerMeasure: data.beatsPerMeasure,
    ticksPerBeat: TICKS_PER_BEAT,
    notes: notesMap,
    subdivisionsByBeat: divisionsPerBeat(data),
  });

  return (
    <main className="legal-page content-page">
      <JsonLd
        data={[
          scoreSchema({
            path: `/community/scores/${resolved.id}`,
            name: score.title,
            description: scoreDescription,
            dateModified: score.updatedAt,
            authorName: score.authorNameVisible ? score.authorDisplayNameSnapshot ?? undefined : undefined,
            authorUsername: score.authorNameVisible ? score.authorUsernameSnapshot ?? undefined : undefined,
            tags: score.tags,
          }),
          breadcrumbList([
            { name: "Drum Score Lab", path: "/" },
            { name: "Community Scores", path: "/community/scores" },
            { name: score.title, path: `/community/scores/${resolved.id}` },
          ]),
        ]}
      />
      <h1>{score.title}</h1>
      <TagChips tags={score.tags} lang={"en"} className="score-page-tags" />
      <p className="legal-updated">
        Updated: {score.updatedAt.toLocaleDateString()}
      </p>
      {isOfficialOwner(score.ownerUid) && (
        <p className="official-badge">{officialBadgeLabel("en")}</p>
      )}
      {score.authorNameVisible && score.authorDisplayNameSnapshot && (
        <p>By: {score.authorDisplayNameSnapshot}</p>
      )}
      <section className="legal-section">
        <h2>Score Preview</h2>
        <div className="button-row">
          <CopyScoreToEditorButton lang="en" musicXml={musicXml} />
        </div>
      </section>
      <div className="osmd-panel">
        <VerovioViewer musicXml={musicXml} />
      </div>
      <section className="legal-section">
        <h2>About this score</h2>
        <p>{scoreDescription}</p>
        <ul>
          <li>Time signature: {facts.timeSignature}</li>
          <li>Measures: {facts.measures}</li>
          <li>Notes: {facts.noteCount}</li>
          {facts.instruments.length > 0 && (
            <li>Instruments: {facts.instruments.join(", ")}</li>
          )}
        </ul>
      </section>
    </main>
  );
}
