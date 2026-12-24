import type { Metadata } from "next";
import { isOfficialOwner, officialBadgeLabel } from "@/lib/official";
import JsonLd from "@/components/JsonLd";
import TagChips from "@/components/TagChips";
import { scoreSchema, breadcrumbList } from "@/lib/structuredData";
import { notFound } from "next/navigation";
import { localePath, pageSeo, isContentLocale } from "@/lib/locales";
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
  params: Promise<{ lang: string; id: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const resolved = await params;
  const isJa = resolved.lang === "ja";
  const score = await getPublicScoreServer(resolved.id);
  if (!score) return {};

  const title = isJa
    ? `${score.title} | 公開ドラム譜`
    : `${score.title} | Community Drum Score`;
  const description = scoreDescriptionText(score, isJa ? "ja" : "en");

  return {
    title,
    description,
    ...pageSeo(resolved.lang, `/community/scores/${resolved.id}`),
  };
}

export default async function CommunityScoreDetailPage({ params }: PageProps) {
  const resolved = await params;
  const isJa = resolved.lang === "ja";
  const score = await getPublicScoreServer(resolved.id);
  if (!score) notFound();
  const textLang = isJa ? "ja" : "en";
  const scoreDescription = scoreDescriptionText(score, textLang);
  const facts = scoreFacts(score, textLang);
  const seoLang = isContentLocale(resolved.lang) ? resolved.lang : "en";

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
            path: localePath(seoLang, `/community/scores/${resolved.id}`),
            name: score.title,
            description: scoreDescription,
            dateModified: score.updatedAt,
            authorName: score.authorNameVisible ? score.authorDisplayNameSnapshot ?? undefined : undefined,
            authorUsername: score.authorNameVisible ? score.authorUsernameSnapshot ?? undefined : undefined,
            tags: score.tags,
          }),
          breadcrumbList([
            { name: "Drum Score Lab", path: localePath(seoLang) },
            { name: isJa ? "公開譜面" : "Community Scores", path: localePath(seoLang, "/community/scores") },
            { name: score.title, path: localePath(seoLang, `/community/scores/${resolved.id}`) },
          ]),
        ]}
      />
      <h1>{score.title}</h1>
      <TagChips tags={score.tags} lang={resolved.lang} className="score-page-tags" />
      <p className="legal-updated">
        {isJa ? "更新日" : "Updated"}: {score.updatedAt.toLocaleDateString()}
      </p>
      {isOfficialOwner(score.ownerUid) && (
        <p className="official-badge">{officialBadgeLabel(isJa ? "ja" : "en")}</p>
      )}
      {score.authorNameVisible && score.authorDisplayNameSnapshot && (
        <p>{isJa ? "投稿者" : "By"}: {score.authorDisplayNameSnapshot}</p>
      )}
      <section className="legal-section">
        <h2>{isJa ? "譜面プレビュー" : "Score Preview"}</h2>
        <div className="button-row">
          <CopyScoreToEditorButton lang={resolved.lang} musicXml={musicXml} />
        </div>
      </section>
      <div className="osmd-panel">
        <VerovioViewer musicXml={musicXml} />
      </div>
      <section className="legal-section">
        <h2>{isJa ? "この譜面について" : "About this score"}</h2>
        <p>{scoreDescription}</p>
        <ul>
          <li>{isJa ? "拍子" : "Time signature"}: {facts.timeSignature}</li>
          <li>{isJa ? "小節数" : "Measures"}: {facts.measures}</li>
          <li>{isJa ? "音符数" : "Notes"}: {facts.noteCount}</li>
          {facts.instruments.length > 0 && (
            <li>{isJa ? "使用楽器" : "Instruments"}: {facts.instruments.join(", ")}</li>
          )}
        </ul>
      </section>
    </main>
  );
}
