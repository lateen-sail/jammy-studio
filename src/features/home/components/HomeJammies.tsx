import { ArrowRight } from "lucide-react";

import { SpreadLink } from "@/components/my/action/SpreadLink";
import { JamShape } from "@/components/my/art/JamShape";
import { Spread } from "@/components/my/display/Spread";
import { JammyCard } from "@/features/home/components/JammyCard";
import { JAMMY_KEYS } from "@/types/work";

/** 3人のジャミーの紹介 */
export function HomeJammies() {
  return (
    <section className="grid border-b-2 md:grid-cols-2 lg:grid-cols-4">
      <div className="relative isolate flex flex-col justify-between gap-6 overflow-hidden bg-block-orange px-6 py-8 max-lg:border-b-2 md:px-8 md:max-lg:border-r-2 lg:border-r-2">
        <JamShape
          shape="splat"
          ink="orange"
          size={224}
          className="absolute -right-9.5 -bottom-16.5 -z-10 rotate-45 lg:right-auto lg:-bottom-64 lg:-left-24 lg:size-96"
        />
        <h2 className="font-display text-heading-2">
          <span className="inline-block">
            <Spread color="orange">得意なこと</Spread>が
          </span>
          <br />
          ちがう、<span className="inline-block">3人のジャミー</span>
        </h2>
        <SpreadLink
          to="/jammies"
          className="flex w-fit items-center gap-2 font-bold"
        >
          ジャミーのことを知る
          <ArrowRight className="size-5" strokeWidth={2.5} aria-hidden />
        </SpreadLink>
      </div>
      {JAMMY_KEYS.map((jammy) => (
        <JammyCard key={jammy} jammy={jammy} />
      ))}
    </section>
  );
}
