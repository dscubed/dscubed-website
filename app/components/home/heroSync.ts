// Shared clock between the hero graph (MorphNetwork) and the hero title
// (HeroTitle), so the title condenses into DS³ as the cubes become the logo.

export type TitlePhase = { phase: 0 | 1 | 2; unfolding: boolean };

let current: TitlePhase = { phase: 0, unfolding: false };
const listeners = new Set<(p: TitlePhase) => void>();

export function setTitlePhase(p: TitlePhase) {
  if (p.phase === current.phase && p.unfolding === current.unfolding) return;
  current = p;
  listeners.forEach((l) => l(p));
}

export function subscribeTitlePhase(l: (p: TitlePhase) => void) {
  listeners.add(l);
  l(current);
  return () => {
    listeners.delete(l);
  };
}

// Back to the start (full title, no highlight). Called whenever the hero
// mounts or unmounts, so returning to the homepage replays from the top
// instead of showing whatever phase was live when the visitor left.
export function resetTitlePhase() {
  setTitlePhase({ phase: 0, unfolding: false });
}
