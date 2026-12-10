import TierHeading from "@/app/components/sponsors/TierHeading";
import Section from "@/app/components/Section";
import { platinum } from "@/app/components/sponsors/sponsorData";
import type { Sponsor } from "@/app/components/sponsors/sponsorData";
import SponsorCard from "@/app/components/sponsors/SponserCard";

export default function PlatinumSponsorSection() {
  return (
    <Section>
      <TierHeading tier="platinum">
        {platinum.length === 1 ? "Platinum Sponsor" : "Platinum Sponsors"}
      </TierHeading>
      <div className="flex justify-center lg:flex-col gap-4">
        {platinum.map((item: Sponsor, index) => (
          <SponsorCard
            tier="platinum"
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
