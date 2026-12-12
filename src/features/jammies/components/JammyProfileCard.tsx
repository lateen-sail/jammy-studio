import { cn } from "cn";
import { type ComponentProps, useId } from "react";

import { Illustration } from "@/components/my/art/Illustration";
import type { JammyProfile } from "@/components/my/art/jammies";
import { Jammy } from "@/components/my/art/Jammy";
import { JamShape } from "@/components/my/art/JamShape";
import { Bubble } from "@/components/my/display/Bubble";
import { JamTag } from "@/components/my/display/JamTag";
import type { JammyKey } from "@/types/work";

type JammyProfileCardProps = {
  profile: JammyProfile;
  /** 瓶を右に置く */
  reverse?: boolean;
};

type Art = {
  block: string;
  /** 担当の英語の呼び名 */
  title: string;
  shape: ComponentProps<typeof JamShape>["shape"];
  fruits: ComponentProps<typeof Illustration>[];
};

const ARTS: Record<JammyKey, Art> = {
  mappy: {
    block: "bg-block-green",
    title: "Sitemap Maker",
    shape: "orange",
    fruits: [
      {
        item: "orange-slice",
        size: 136,
        rotate: -12,
        className: "-top-8 -right-6",
      },
      { item: "orange", size: 64, rotate: 12, className: "top-24 right-28" },
      { item: "leaf", size: 48, rotate: -30, className: "top-28 right-4" },
      { item: "leaf", size: 40, rotate: 25, className: "top-8 right-40" },
    ],
  },
  jenity: {
    block: "bg-block-blue",
    title: "Entity Maker",
    shape: "strawberry",
    fruits: [
      {
        item: "strawberry",
        size: 112,
        rotate: -25,
        className: "-top-10 -right-4",
      },
      { item: "blossom", size: 40, className: "top-4 right-36" },
      { item: "leaf", size: 48, rotate: -40, className: "top-24 right-4" },
    ],
  },
  rb: {
    block: "bg-block-pink",
    title: "Request & Response Maker",
    shape: "blueberry",
    fruits: [
      {
        item: "blueberry",
        size: 96,
        rotate: -12,
        className: "-top-4 -right-6",
      },
      { item: "blueberry", size: 48, rotate: 12, className: "top-26 right-36" },
      { item: "leaf", size: 48, rotate: -35, className: "top-26 right-4" },
      { item: "leaf", size: 40, rotate: 20, className: "top-6 right-40" },
    ],
  },
};

/** 1人のジャミーの名前、ジャム、性格、担当、大事にしている考え方 */
export function JammyProfileCard({
  profile,
  reverse = false,
}: JammyProfileCardProps) {
  const nameId = useId();
  const { key, name, jam, color, traits, motto } = profile;
  const { block, title, shape, fruits } = ARTS[key];

  return (
    <article
      aria-labelledby={nameId}
      className={cn(
        "group relative isolate overflow-hidden border-b-2 px-6 py-14 md:px-10 md:py-20",
        block,
      )}
    >
      <JamShape
        shape={shape}
        ink={color}
        size={288}
        className="absolute top-10 -right-6 -z-10 md:top-1/2 md:right-10 md:size-80 md:-translate-y-1/2 md:max-lg:hidden"
      />
      {/* 2列で文が右へ広がる幅では、角の果物のほかを隠し、名前に重ねない */}
      {fruits.map((fruit, index) => (
        <Illustration
          key={`${fruit.item}-${String(fruit.size)}`}
          {...fruit}
          className={cn(
            "absolute -z-10",
            index > 0 && "md:max-lg:hidden",
            fruit.className,
          )}
        />
      ))}
      <div
        className={cn(
          "grid items-center gap-10 md:gap-16",
          reverse
            ? "md:grid-cols-[1fr_auto] md:*:first:order-2"
            : "md:grid-cols-[auto_1fr]",
        )}
      >
        <div className="flex justify-center">
          <Jammy
            jammy={key}
            size={256}
            className="transition-[rotate] duration-300 group-hover:-rotate-3 md:h-80"
          />
        </div>
        <div className="flex min-w-0 flex-col items-start gap-5">
          <p className="font-en text-xl tracking-wide uppercase">{title}</p>
          <h2 id={nameId} className="font-display text-5xl md:text-6xl">
            {name}
          </h2>
          <JamTag>{jam}</JamTag>
          <ul className="flex flex-col gap-1 font-bold">
            {traits.map((trait) => (
              <li
                key={trait}
                className="pl-[1em] -indent-[1em] before:content-['・']"
              >
                {trait}
              </li>
            ))}
          </ul>
          <Bubble
            tail={reverse ? "right" : "left"}
            className="w-full max-w-md wrap-anywhere"
          >
            大事にしていること：{motto}
          </Bubble>
        </div>
      </div>
    </article>
  );
}
