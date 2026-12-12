import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/my/action/Button";
import { Illustration } from "@/components/my/art/Illustration";
import { JAMMIES } from "@/components/my/art/jammies";
import { JamShape } from "@/components/my/art/JamShape";
import { Spread } from "@/components/my/display/Spread";
import { JammyProfileCard } from "@/features/jammies/components/JammyProfileCard";
import { JAMMY_KEYS } from "@/types/work";

/** ジャミーの紹介 */
export function JammiesPage() {
  return (
    <>
      <section className="relative isolate overflow-hidden border-b-2 bg-block-yellow px-6 py-14 md:px-10 md:py-20">
        <JamShape
          shape="splat"
          ink="yellow"
          size={224}
          className="absolute -top-4 -right-16 -z-10 rotate-12 md:-right-6 md:size-80"
        />
        <div className="flex flex-col gap-4">
          <h1 className="font-display text-display">
            <Spread color="yellow">ジャミー</Spread>たち
          </h1>
          <p className="max-w-xl font-bold">
            設計の担当を分け合う、ジャムの瓶のなかまたち。それぞれの得意なことで、あなたの設計を手伝います。
          </p>
        </div>
      </section>
      {JAMMY_KEYS.map((key, index) => (
        <JammyProfileCard
          key={key}
          profile={JAMMIES[key]}
          reverse={index % 2 === 1}
        />
      ))}
      <section className="relative isolate flex flex-col items-center gap-6 overflow-hidden border-b-2 bg-block-lavender px-6 pt-14 pb-28 text-center md:pb-14">
        <Illustration
          item="toast"
          size={112}
          rotate={12}
          className="absolute -bottom-8 -left-6 -z-10"
        />
        <Illustration
          item="toast"
          size={80}
          rotate={-24}
          className="absolute right-17 bottom-2 -z-10"
        />
        <Illustration
          item="toast"
          size={112}
          rotate={12}
          className="absolute -right-8 -bottom-8 -z-10"
        />
        <h2 className="font-display text-heading-2">
          ジャミーと、
          <wbr />
          設計を始めよう
        </h2>
        <Button variant="primary" icon={ArrowRight} asChild>
          <Link to="/">アイデアを書く</Link>
        </Button>
      </section>
    </>
  );
}
