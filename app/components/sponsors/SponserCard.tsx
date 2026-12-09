import { ArrowRightIcon } from "@heroicons/react/24/solid";
import clsx from "clsx";
import Image from "next/image";
import Link from "next/link";
import { TIER_STYLES, type Tier } from "./tierStyles";
import TierShimmer from "./TierShimmer";

export default function SponsorCard({
  className,
  name,
  category,
  image,
  link,
  filter = "",
  tier = "partner",
}: {
  className?: string;
  name: string;
  category: string;
  image: string;
  link: string;
  filter: string;
  tier?: Tier;
}) {
  const t = TIER_STYLES[tier];
  return (
    <div
      className={clsx(
        "group relative max-w-158 w-full aspect-video min-h-80 rounded-2xl overflow-hidden border border-transparent transition duration-300 hover:-translate-y-1 [box-shadow:var(--tier-rest)] hover:[box-shadow:var(--tier-glow)]",
        className,
      )}
      style={
        {
          background: `${t.fill} padding-box, ${t.border} border-box`,
          "--tier-rest": t.rest,
          "--tier-glow": t.glow,
        } as React.CSSProperties
      }
    >
      {t.shimmer && <TierShimmer />}
      {/* Soft sheen in the top corner, brighter on hover */}
      <div
        className="pointer-events-none absolute inset-0 opacity-70 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(120% 80% at 0% 0%, rgba(255,255,255,0.10), transparent 55%)",
        }}
      />
      <div className="absolute z-10 w-full flex justify-between gap-2 p-4">
        <div className="flex flex-col gap-1 my-auto">
          <h4 className="text-xl leading-tight text-text-primary">{name}</h4>
          <p className="leading-none text-lg" style={{ color: t.category }}>
            {category}
          </p>
        </div>
        <Link
          href={link}
          target="_blank"
          className="flex h-max bg-black/5 hover:bg-black/10 dark:bg-white/5 dark:hover:bg-white/10 text-black/60 dark:text-white/60 transition gap-2 px-4 py-3.5 rounded-lg cursor-pointer"
        >
          <span className="my-auto w-max">More</span>
          <ArrowRightIcon className="my-auto w-5 h-5" />
        </Link>
      </div>
      <Image
        className={clsx(
          "absolute w-80 sm:w-60 h-max max-h-16 left-1/2 top-1/2 translate-x-[-50%] translate-y-[-50%] saturate-0 object-contain dark:invert pointer-events-none",
          filter,
        )}
        src={image}
        width={200}
        height={200}
        alt={`${name} logo`}
      />
    </div>
  );
}
