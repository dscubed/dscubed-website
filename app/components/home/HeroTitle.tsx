"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

// "Data Science Student Society" condenses into DS³ and unfolds again.
// Every glyph is measured in both layouts and animated between them (FLIP), so
// letters travel to their real destinations instead of fading in place.

const WORDS = ["Data", "Science", "Student", "Society"];

type Phase = 0 | 1 | 2; // 0 full name, 1 initials highlighted, 2 DS³
const TIMELINE: { phase: Phase; ms: number }[] = [
  { phase: 0, ms: 4200 },
  { phase: 1, ms: 1100 },
  { phase: 2, ms: 3600 },
  { phase: 1, ms: 1100 },
];

const EASE = [0.76, 0, 0.24, 1] as const; // smooth in-out, quick through the middle
const MOVE = 0.95; // seconds for glyphs to travel
// DS³ is drawn this many times the heading size, so it fills the two lines.
const COND = 1.85;

type Box = { x: number; y: number; h: number };
type Measure = { full: Box[][]; D: Box; S: Box; three: Box };

export default function HeroTitle({ active, className = "" }: { active: boolean; className?: string }) {
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  const [m, setM] = useState<Measure | null>(null);
  const root = useRef<HTMLHeadingElement>(null);
  const fullRefs = useRef<(HTMLSpanElement | null)[][]>(WORDS.map(() => []));
  const condRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const measure = useCallback(() => {
    const r = root.current?.getBoundingClientRect();
    if (!r) return;
    const box = (el: HTMLElement | null): Box => {
      const b = el!.getBoundingClientRect();
      return { x: b.left - r.left, y: b.top - r.top, h: b.height };
    };
    const S = box(condRefs.current[1]);
    const sup = box(condRefs.current[2]);
    setM({
      full: fullRefs.current.map((w) => w.map(box)),
      D: box(condRefs.current[0]),
      S,
      // Sit the ³ against the top of the S rather than the browser's sup box.
      three: { x: sup.x + S.h * 0.02, y: S.y + S.h * 0.1, h: sup.h },
    });
  }, []);

  useLayoutEffect(() => {
    measure();
    document.fonts?.ready.then(measure);
    const ro = new ResizeObserver(measure);
    if (root.current) ro.observe(root.current);
    return () => ro.disconnect();
  }, [measure]);

  useEffect(() => {
    if (!active || reduce) return;
    const t = setTimeout(() => setStep((s) => (s + 1) % TIMELINE.length), TIMELINE[step].ms);
    return () => clearTimeout(t);
  }, [active, reduce, step]);

  const phase: Phase = reduce ? 0 : TIMELINE[step].phase;
  const condensing = phase === 2;
  const unfolding = step === 3; // highlight phase straight after DS³

  // Glyph target for the current phase, relative to its place in the full name.
  const target = (wi: number, ci: number) => {
    if (!m) return {};
    const from = m.full[wi][ci];
    const isInitial = ci === 0;
    if (!condensing) {
      return {
        x: 0,
        y: 0,
        scale: 1,
        opacity: isInitial || phase === 0 ? 1 : 0.32,
        filter: "blur(0px)",
      };
    }
    if (!isInitial) {
      // Slide into the word's own initial (which is itself moving) and blur out.
      const home = wi === 0 ? m.D : wi === 1 ? m.S : m.three;
      const init = m.full[wi][0];
      return {
        x: home.x + (from.x - init.x) * 0.15 - from.x,
        y: home.y - from.y,
        scale: home.h / from.h,
        opacity: 0,
        filter: "blur(6px)",
      };
    }
    const to = wi === 0 ? m.D : wi === 1 ? m.S : m.three;
    const scale = to.h / from.h;
    return {
      x: to.x - from.x,
      y: to.y - from.y,
      scale,
      // The two trailing S's dissolve as they become the ³.
      opacity: wi >= 2 ? 0 : 1,
      filter: wi >= 2 ? "blur(3px)" : "blur(0px)",
    };
  };

  // Stagger: condensing runs right-to-left, unfolding left-to-right.
  const order: [number, number][] = WORDS.flatMap((w, wi) => w.split("").map((_, ci) => [wi, ci] as [number, number]));
  const delayFor = (wi: number, ci: number) => {
    if (!condensing && !unfolding) return 0;
    const idx = order.findIndex(([a, b]) => a === wi && b === ci);
    const n = order.length;
    const k = condensing ? n - 1 - idx : idx;
    return ci === 0 ? (condensing ? 0.18 : 0) : k * 0.012;
  };

  return (
    <h1 ref={root} className={`relative ${className}`} aria-label="Data Science Student Society (DSCubed)">
      {/* In-flow full name: sizes the heading and is the measuring layout. */}
      <span aria-hidden className={m ? "invisible" : ""}>
        {WORDS.map((w, wi) => (
          <span key={w}>
            {w.split("").map((c, ci) => (
              <span
                key={ci}
                ref={(el) => {
                  fullRefs.current[wi][ci] = el;
                }}
              >
                {c}
              </span>
            ))}
            {wi === 1 ? <br /> : wi < WORDS.length - 1 ? " " : ""}
          </span>
        ))}
      </span>

      {/* Condensed layout, measured only. */}
      <span
        aria-hidden
        className="invisible absolute left-0 top-1/2 -translate-y-1/2 whitespace-nowrap"
        style={{ fontSize: `${COND}em` }}
      >
        <span ref={(el) => { condRefs.current[0] = el; }}>D</span>
        <span ref={(el) => { condRefs.current[1] = el; }}>S</span>
        <sup ref={(el) => { condRefs.current[2] = el; }} className="text-[0.55em] align-[0.75em]">3</sup>
      </span>

      {/* Animated glyphs, each placed where it sits in the full name. */}
      {m && (
        <span aria-hidden className="absolute inset-0">
          {WORDS.map((w, wi) =>
            w.split("").map((c, ci) => (
              <motion.span
                key={`${wi}-${ci}`}
                className="absolute will-change-transform"
                style={{ left: m.full[wi][ci].x, top: m.full[wi][ci].y, transformOrigin: "0 0" }}
                initial={false}
                animate={target(wi, ci)}
                transition={{
                  duration: phase === 1 && !unfolding ? 0.7 : MOVE,
                  ease: EASE,
                  delay: delayFor(wi, ci),
                }}
              >
                {c}
              </motion.span>
            )),
          )}
          {/* The ³ resolves where the two S's land. */}
          <motion.span
            className="absolute"
            style={{ left: m.three.x, top: m.three.y, fontSize: `${0.55 * COND}em`, transformOrigin: "0 100%" }}
            initial={false}
            animate={
              condensing
                ? { opacity: 1, scale: 1, filter: "blur(0px)" }
                : { opacity: 0, scale: 0.7, filter: "blur(4px)" }
            }
            transition={{ duration: 0.45, ease: EASE, delay: condensing ? MOVE * 0.6 : 0 }}
          >
            3
          </motion.span>
        </span>
      )}
    </h1>
  );
}
