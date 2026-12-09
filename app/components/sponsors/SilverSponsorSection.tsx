import TierHeading from "@/app/components/sponsors/TierHeading";
import Section from "@/app/components/Section";
import { silver } from "@/app/components/sponsors/sponsorData";
import SponsorCard from "@/app/components/sponsors/SponserCard";
import type { Sponsor } from "@/app/components/sponsors/sponsorData";

export default function SilverSponsorSection() {
  if (silver.length === 0) return null;
  return (
    <Section>
      <TierHeading tier="silver">
        {silver.length === 1 ? "Silver Sponsor" : "Silver Sponsors"}
      </TierHeading>
      <div className="flex justify-center lg:flex-col gap-4">
        {silver.map((item: Sponsor, index) => (
          <SponsorCard
            tier="silver"
            name={item.name}
            category={item.category}
            image={item.image}
            link={item.link}
            filter={item.filter || ""}
            key={index}
          />
        ))}
      </div>
    </Section>
  );
}
