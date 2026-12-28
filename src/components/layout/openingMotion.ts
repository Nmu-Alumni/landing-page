/**
 * Pages arrive as ready-made HTML whose opening animation (`data-enter`) is already playing when
 * React redraws the page. These two steps let the new copy carry on from the same moment
 * instead of starting again.
 */
let startedAt: number | null | undefined; // undefined: nothing to carry on

export function noteOpeningMotion() {
  const opening = document.getAnimations().find(
    (animation) => (animation as CSSAnimation).animationName === "site-settle",
  );
  // Not in the list means it has already finished.
  startedAt = opening ? Number(opening.startTime ?? document.timeline.currentTime) : null;
}

export function resumeOpeningMotion() {
  if (startedAt === undefined) return;
  const page = document.documentElement;
  const elapsed = startedAt === null ? 9999 : Math.max(0, performance.now() - startedAt);
  startedAt = undefined;
  page.style.setProperty("--enter-elapsed", `${elapsed}ms`);
  window.setTimeout(() => page.style.removeProperty("--enter-elapsed"), 5000);
}
