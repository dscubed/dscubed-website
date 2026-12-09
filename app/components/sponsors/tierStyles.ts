export type Tier = "platinum" | "gold" | "silver" | "partner";

// Metallic treatment per tier: card fill, hairline border, hover glow,
// category tint and the heading's gradient text.
export const TIER_STYLES: Record<
  Tier,
  {
    fill: string;
    border: string;
    rest: string;
    glow: string;
    category: string;
    heading: string;
    shimmer?: boolean;
  }
> = {
  platinum: {
    // Brightest, coolest metal, a faint halo at rest and a slow light sweep.
    fill: "linear-gradient(135deg, #5d6069 0%, #363840 42%, #2a2c32 60%, #6a6d77 100%)",
    border: "linear-gradient(135deg, #ffffff 0%, #b3b6bf 40%, #f6f5f3 70%, #9a9da6 100%)",
    rest: "0 0 46px -10px rgba(214, 222, 240, 0.28)",
    glow: "0 0 64px -8px rgba(226, 232, 248, 0.42)",
    category: "rgba(236, 239, 246, 0.8)",
    heading: "linear-gradient(180deg, #ffffff 25%, #b4b7c0 100%)",
    shimmer: true,
  },
  gold: {
    // Softer champagne gold: lighter and less saturated.
    fill: "linear-gradient(135deg, #63553b 0%, #433a2b 50%, #6b5c40 100%)",
    border: "linear-gradient(135deg, #eedfb8 0%, #a28e62 45%, #e2cf9e 100%)",
    rest: "none",
    glow: "0 24px 60px -20px rgba(226, 204, 150, 0.28)",
    category: "rgba(238, 222, 184, 0.78)",
    heading: "linear-gradient(180deg, #f5ead0 25%, #c2a873 100%)",
  },
  silver: {
    // Darker and flatter than platinum: no halo, no sweep, muted edge.
    fill: "linear-gradient(135deg, #2a2b2f 0%, #212225 55%, #2b2d31 100%)",
    border: "linear-gradient(135deg, #8c9097 0%, #474a50 50%, #7a7e85 100%)",
    rest: "none",
    glow: "0 20px 50px -24px rgba(190, 196, 204, 0.16)",
    category: "rgba(200, 204, 210, 0.58)",
    heading: "linear-gradient(180deg, #d9dce0 25%, #858a91 100%)",
  },
  partner: {
    fill: "linear-gradient(135deg, #221d33 0%, #17151f 55%, #1f1a2e 100%)",
    border: "linear-gradient(135deg, rgba(190, 170, 255, 0.35), rgba(255, 255, 255, 0.06) 60%, rgba(190, 170, 255, 0.25))",
    rest: "none",
    glow: "0 24px 60px -24px rgba(150, 120, 230, 0.3)",
    category: "rgba(220, 210, 255, 0.62)",
    heading: "linear-gradient(180deg, #ffffff 25%, #c4b8ee 100%)",
  },
};
