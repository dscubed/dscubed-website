import TierHeading from "@/app/components/sponsors/TierHeading";
import Section from "@/app/components/Section";
import { partners } from "@/app/components/sponsors/sponsorData";
import SponsorCard from "@/app/components/sponsors/SponserCard";
import type { Sponsor } from "@/app/components/sponsors/sponsorData";

export default function PartnerSection() {
  if (partners.length === 0) return null;
  return (
    <Section>
      <TierHeading tier="partner">
        {partners.length === 1 ? "Partner" : "Partners"}
      </TierHeading>
      <div className="flex justify-center lg:flex-col gap-4">
        {partners.map((item: Sponsor, index) => (
          <SponsorCard
            tier="partner"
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
