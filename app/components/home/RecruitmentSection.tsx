"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowTopRightOnSquareIcon } from "@heroicons/react/24/solid";
import Section from "@/app/components/Section";
import { MotionDiv, MotionH2 } from "./MotionDiv";

// Keep in sync with recruitment_2027/src/lib/config/recruitment.ts.
const OPENS_AT = Date.parse("2027-02-22T09:00:00+11:00");
const CLOSES_AT = Date.parse("2027-03-07T23:59:59+11:00");
const SITE = "https://recruitment.dscubed.org.au/";

const UNITS = ["Days", "Hours", "Minutes", "Seconds"];

function Countdown({ now }: { now: number | null }) {
  const left = Math.max(0, OPENS_AT - (now ?? OPENS_AT));
  const values = [
    Math.floor(left / 86400000),
    Math.floor(left / 3600000) % 24,
    Math.floor(left / 60000) % 60,
    Math.floor(left / 1000) % 60,
  ];

  return (
    <div className="grid grid-cols-4 gap-6 w-full max-w-3xl sm:grid-cols-2">
      {UNITS.map((label, index) => (
        <div
          key={label}
          className="flex flex-col items-center gap-2 rounded-2xl bg-background px-4 py-8 sm:py-6"
        >
          {/* "--" until mounted, so the server and first client render match */}
          <span className="text-7xl sm:text-6xl tracking-tight leading-none tabular-nums">
            {now === null ? "--" : String(values[index]).padStart(2, "0")}
          </span>
          <span className="text-lg text-text-secondary">{label}</span>
        </div>
      ))}
    </div>
  );
}

export default function RecruitmentSection() {
  // null until mounted, so the server and first client render match
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const isOpen = now !== null && now >= OPENS_AT && now < CLOSES_AT;
  const isClosed = now !== null && now >= CLOSES_AT;

  return (
    <Section>
      <MotionH2
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-50px" }}
        transition={{ duration: 0.6 }}
        className="text-5xl sm:text-4xl text-center mx-auto leading-tight"
      >
        Recruitment 2027
      </MotionH2>

      <MotionDiv
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-50px" }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="max-w-3xl mx-auto text-center"
      >
        <p className="text-text-secondary text-lg leading-relaxed">
          We&apos;re recruiting officers for Semester 1, 2027. Join one of our
          seven teams, help run the socials, workshops and industry nights
          that bring data students together, and meet people who love data as
          much as you do.
        </p>
      </MotionDiv>

      <MotionDiv
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-50px" }}
        transition={{ duration: 0.8, delay: 0.3 }}
        className="flex flex-col items-center gap-6"
      >
        {isClosed ? (
          <p className="text-4xl sm:text-3xl text-center">
            Applications for Semester 1, 2027 have closed.
          </p>
        ) : isOpen ? (
          <p className="text-4xl sm:text-3xl text-center">
            Applications are now open.
          </p>
        ) : (
          <>
            <p className="text-xl text-text-secondary">Applications open in</p>
            <Countdown now={now} />
            <p className="text-lg text-text-secondary">
              22 Feb 2027, 9:00 am AEDT
            </p>
          </>
        )}
      </MotionDiv>

      <MotionDiv
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-50px" }}
        transition={{ duration: 0.6, delay: 0.4 }}
        className="flex flex-col items-center gap-4 text-center"
      >
        <Link
          href={isOpen ? `${SITE}apply` : SITE}
          target="_blank"
          className="flex items-center gap-3 w-max bg-foreground text-background px-8 py-4 font-medium rounded-full"
        >
          <span>{isOpen ? "Apply Now" : "Explore Roles"}</span>
          <ArrowTopRightOnSquareIcon className="w-6 h-6" />
        </Link>
        {!isClosed && (
          <p className="text-text-secondary">
            No committee experience needed. Students from any course are
            welcome.
          </p>
        )}
      </MotionDiv>
    </Section>
  );
}
