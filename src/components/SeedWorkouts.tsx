"use client";

import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import VerovioViewer from "@/components/VerovioViewer";
import { buildMusicXml } from "@/lib/musicXml";
import { TICKS_PER_BEAT } from "@/lib/scoreData";
import { workouts, workoutScoreData, workoutTags, type Workout } from "@/lib/workouts";
import {
  getMyPublicProfile,
  listScores,
  saveScore,
  setScoreVisibility,
  type SavedGrid,
  type UserPublicProfile,
} from "@/lib/firestore";

const levelLabel = { 1: "初級", 2: "中級", 3: "上級" } as const;

const workoutXml = (workout: Workout) => {
  const data = workoutScoreData(workout);
  return buildMusicXml({
    measures: data.measures,
    beatsPerMeasure: data.beatsPerMeasure,
    ticksPerBeat: TICKS_PER_BEAT,
    notes: new Map(
      data.notes.map((note) => [
        `${note.row}:${note.tick}`,
        { duration: note.duration, type: note.type },
      ])
    ),
    subdivisionsByBeat: data.subdivisionsPerBeat,
  });
};

export default function SeedWorkouts() {
  const { user, loading } = useAuth();
  const [profile, setProfile] = useState<UserPublicProfile | null>(null);
  const [existingTitles, setExistingTitles] = useState<Set<string> | null>(null);
  const [selected, setSelected] = useState<Set<string>>(
    () => new Set(workouts.map((workout) => workout.slug))
  );
  const [preview, setPreview] = useState<string>(workouts[0].slug);
  const [log, setLog] = useState<string[]>([]);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!user) return;
    let active = true;
    Promise.all([getMyPublicProfile(user.uid), listScores(user.uid)]).then(
      ([nextProfile, scores]) => {
        if (!active) return;
        setProfile(nextProfile);
        setExistingTitles(new Set(scores.map((score) => score.title)));
      }
    );
    return () => {
      active = false;
    };
  }, [user]);

  const previewWorkout = workouts.find((workout) => workout.slug === preview)!;
  const previewXml = useMemo(() => workoutXml(previewWorkout), [previewWorkout]);

  const authorName = profile?.displayName?.trim() || "";
  const ready = !!user && !!profile?.username && !!authorName && existingTitles !== null;

  const toggle = (slug: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });

  const run = async () => {
    if (!user || !ready || !existingTitles) return;
    const targets = workouts.filter(
      (workout) => selected.has(workout.slug) && !existingTitles.has(workout.title)
    );
    if (targets.length === 0) return;
    setRunning(true);
    const posted = new Set(existingTitles);
    for (const workout of targets) {
      const id = await saveScore(
        user.uid,
        workout.title,
        workoutScoreData(workout) as SavedGrid,
        undefined,
        workoutTags(workout)
      );
      if (!id) {
        setLog((prev) => [...prev, `✗ ${workout.title}: 保存に失敗しました`]);
        continue;
      }
      // Author name comes from the public profile only, never the e-mail.
      const ok = await setScoreVisibility(user.uid, id, {
        isPublic: true,
        authorNameVisible: true,
        authorDisplayName: null,
        authorAvatarUrl: null,
      });
      posted.add(workout.title);
      setLog((prev) => [
        ...prev,
        ok ? `✓ ${workout.title}` : `△ ${workout.title}: 保存はできましたが公開に失敗しました`,
      ]);
    }
    setExistingTitles(posted);
    setRunning(false);
  };

  // Add / refresh the tags of drills that were posted before tags existed.
  const retag = async () => {
    if (!user || !ready) return;
    setRunning(true);
    const scores = await listScores(user.uid);
    for (const workout of workouts) {
      const score = scores.find((item) => item.title === workout.title);
      if (!score) continue;
      const tags = workoutTags(workout);
      const id = await saveScore(user.uid, score.title, score.data, score.id, tags);
      setLog((prev) => [...prev, id ? `🏷 ${workout.title}: ${tags.join(", ")}` : `✗ ${workout.title}: タグの更新に失敗しました`]);
    }
    setRunning(false);
  };

  if (loading) return <main className="legal-page content-page"><p>読み込み中…</p></main>;

  const pending = workouts.filter(
    (workout) => selected.has(workout.slug) && !existingTitles?.has(workout.title)
  ).length;

  return (
    <main className="legal-page content-page">
      <h1>公式サンプル譜面の投稿（開発用）</h1>
      <p className="legal-updated">
        このページは手元の開発サーバーでだけ開けます。本番では表示されません。
      </p>

      {!user ? (
        <p>運営アカウントでログインしてください（右上の「Googleでログイン」）。</p>
      ) : !profile?.username || !authorName ? (
        <p>
          先にプロフィールでユーザー名と表示名を設定してください。表示名が作者名として公開されます。
        </p>
      ) : (
        <p>
          作者名「<strong>{authorName}</strong>」（@{profile.username}）として公開します。UID:{" "}
          <code>{user.uid}</code>
        </p>
      )}

      <div className="osmd-panel" style={{ margin: "16px 0" }}>
        <div className="osmd-header">
          <h2>{previewWorkout.title}</h2>
        </div>
        <VerovioViewer musicXml={previewXml} />
      </div>

      <ul style={{ listStyle: "none", padding: 0, display: "grid", gap: 6 }}>
        {workouts.map((workout) => {
          const done = existingTitles?.has(workout.title);
          return (
            <li key={workout.slug} style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <input
                type="checkbox"
                checked={selected.has(workout.slug)}
                disabled={done || running}
                onChange={() => toggle(workout.slug)}
                aria-label={workout.title}
              />
              <button type="button" className="ghost" onClick={() => setPreview(workout.slug)}>
                {workout.title}
              </button>
              <span className="legal-updated" style={{ margin: 0 }}>
                {levelLabel[workout.level]}
                {done ? "・投稿済み" : ""}
              </span>
            </li>
          );
        })}
      </ul>

      <div className="button-row" style={{ marginTop: 16 }}>
        <button type="button" onClick={run} disabled={!ready || running || pending === 0}>
          {running ? "投稿中…" : `選択した ${pending} 曲をクラウドに保存して公開`}
        </button>
        <button type="button" className="ghost" onClick={retag} disabled={!ready || running}>
          投稿済みの公式譜面にタグを付ける
        </button>
      </div>

      {log.length > 0 && (
        <pre style={{ marginTop: 16, whiteSpace: "pre-wrap" }}>{log.join("\n")}</pre>
      )}
    </main>
  );
}
