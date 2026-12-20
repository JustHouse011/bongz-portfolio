export interface HomeChapterTimeline {
  chapter: number;
  localProgress: number;
  transition: number;
  incoming: number | null;
}

export function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

export function chapterTimeline(scrollY: number, viewportHeight: number, chapterCount: number): HomeChapterTimeline {
  const height = Math.max(1, viewportHeight);
  const raw = scrollY / height;
  const chapter = Math.max(0, Math.min(chapterCount - 1, Math.floor(raw)));
  const localProgress = clamp01(raw - chapter);
  const incoming = chapter < chapterCount - 1 ? chapter + 1 : null;
  const transition = incoming === null ? 0 : clamp01((localProgress - 0.12) / 0.78);
  return {chapter, localProgress, transition, incoming};
}
