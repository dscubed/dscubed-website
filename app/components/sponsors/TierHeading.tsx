import { TIER_STYLES, type Tier } from "./tierStyles";

export default function TierHeading({ tier, children }: { tier: Tier; children: React.ReactNode }) {
  const s = TIER_STYLES[tier];
  const line = s.border;
  return (
    <div className="flex items-center justify-center gap-5 mb-2">
      <span className="h-px w-16 sm:w-8 opacity-60" style={{ background: line }} />
      <h3
        className="text-3xl sm:text-2xl font-display uppercase tracking-[0.04em] text-center bg-clip-text text-transparent"
        style={{ backgroundImage: s.heading }}
      >
        {children}
      </h3>
      <span className="h-px w-16 sm:w-8 opacity-60" style={{ background: line }} />
    </div>
  );
}
