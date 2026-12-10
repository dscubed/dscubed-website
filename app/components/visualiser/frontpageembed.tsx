"use client";

import HeroTitle from "@/app/components/home/HeroTitle";
import { useState } from "react";
import { motion } from "framer-motion";
import FrontPageVisualiser from "./FrontPageVisualiser";
import vocab from "@/public/visualiser/front.json";
import Link from "next/link";
import { useHomeLoader } from "@/app/components/home/HomeLoaderContext";

const FADE_UP_DURATION = 0.7;
const FADE_UP_EASE = [0.25, 0.1, 0.25, 1] as const;

function fadeUp(delay: number, revealed: boolean) {
  return {
    initial: { opacity: 0, y: 24 },
    animate: revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 },
    transition: {
      duration: FADE_UP_DURATION,
      ease: FADE_UP_EASE,
      delay: revealed ? delay : 0,
    },
  };
}

export default function FrontPageEmbed() {
  const [words] = useState<string[]>(vocab as string[]);
  const embeddings = null;
  const { setLoaded, isFullyRevealed } = useHomeLoader();

  return (
    <div className="relative w-full shadow-[0_100px_100px_-50px_rgba(32,28,78,1)] border-b-2 border-b-[rgb(60,56,100)]">
      {/* Background color */}
      <div className="absolute inset-0 w-full h-full bg-[#12121d]"></div>

      <div className="relative w-full flex flex-col min-h-svh lg:min-h-max lg:h-[calc(63px+96px*2+450px+450px)] sm:h-[calc(63px+96px*2+450px+350px)] xs:h-[calc(63px+96px*2+450px+300px)]">
        <div className="z-10 relative px-5 py-20 sm:pt-24 sm:pb-10 lg:py-24 lg:pb-8 my-auto lg:my-0 pointer-events-none">
          <div className="flex flex-col gap-10 max-w-screen-xl lg:max-w-125 mx-auto">
            <div className="grid gap-20 sm:gap-10">
              <div className="flex flex-col gap-10 my-auto max-w-2xl">
                <motion.div {...fadeUp(0.1, isFullyRevealed)}>
                  <HeroTitle
                    active={isFullyRevealed}
                    className="text-[6rem] lg:text-[4.75rem] sm:text-[4rem] xs:text-[3.25rem] font-display font-medium leading-[1.02]"
                  />
                </motion.div>
                <motion.p
                  className="text-xl xs:text-lg leading-relaxed max-w-xl"
                  {...fadeUp(0.3, isFullyRevealed)}
                >
                  UniMelb&apos;s largest data science club, with 700+ members.
                  Backed by IMC, Jane Street and Accenture. Run by students.
                </motion.p>
                <motion.div {...fadeUp(0.9, isFullyRevealed)}>
                  <Link
                    target="_blank"
                    href="https://umsu.unimelb.edu.au/buddy-up/clubs/clubs-listing/join/dscubed/"
                    className="w-max bg-foreground text-background px-6 py-3.5 font-medium rounded-full pointer-events-auto"
                  >
                    Get Membership
                  </Link>
                </motion.div>
              </div>
            </div>
          </div>
        </div>

        <div className="absolute top-0 left-0 w-full h-full cursor-pointer lg:cursor-default">
          <FrontPageVisualiser
            vocab={words}
            embeddings={embeddings}
            onLoaded={() => setLoaded(true)}
            isFullyRevealed={isFullyRevealed}
          />
        </div>
      </div>
    </div>
  );
}
