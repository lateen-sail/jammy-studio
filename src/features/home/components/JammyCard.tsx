import { cn } from "cn";
import { type ComponentProps, useId } from "react";

import { Illustration } from "@/components/my/art/Illustration";
import { JAMMIES } from "@/components/my/art/jammies";
import { Jammy } from "@/components/my/art/Jammy";
import { JamShape } from "@/components/my/art/JamShape";
import { Bubble } from "@/components/my/display/Bubble";
import { JamTag } from "@/components/my/display/JamTag";
import type { JammyKey } from "@/types/work";

type JammyCardProps = { jammy: JammyKey };

type Card = {
  block: string;
  description: string;
  words: string;
  shape: ComponentProps<typeof JamShape>;
  fruits: ComponentProps<typeof Illustration>[];
};

const CARDS: Record<JammyKey, Card> = {
  mappy: {
    block: "bg-block-green",
    description: "必要な画面と、そのつながりを考える",
    words: "まずは画面を並べてみよう。どこから、どこへ行くのかを地図にするよ！",
    shape: {
      shape: "orange",
      ink: "green",
      size: 256,
      className: "-bottom-16 -left-12",
    },
    fruits: [
      {
        item: "orange-slice",
        size: 136,
        rotate: -12,
        className: "-top-14 -right-5.5",
      },
      {
        item: "orange",
        size: 64,
        rotate: 12,
        className: "top-16 right-27.5 max-[24rem]:hidden lg:max-[90rem]:hidden",
      },
      { item: "leaf", size: 56, rotate: -30, className: "top-20 right-8" },
      {
        item: "leaf",
        size: 40,
        rotate: 25,
        className: "top-6 right-37.5 max-[24rem]:hidden lg:max-[90rem]:hidden",
      },
    ],
  },
  jenity: {
    block: "bg-block-blue",
    description: "画面に出すものから、データの形を考える",
    words:
      "画面に出すものを見て、データを分けるよ。同じことを2回書かないのがコツ！",
    shape: {
      shape: "strawberry",
      ink: "blue",
      size: 256,
      className: "-bottom-16 -left-17",
    },
    fruits: [
      {
        item: "strawberry",
        size: 112,
        rotate: -25,
        className: "-top-13 -right-3",
      },
      {
        item: "strawberry",
        size: 56,
        rotate: 20,
        className: "top-16 right-28 max-[24rem]:hidden lg:max-[90rem]:hidden",
      },
      {
        item: "blossom",
        size: 40,
        className: "top-1 right-31.5 max-[24rem]:hidden lg:max-[90rem]:hidden",
      },
      { item: "leaf", size: 48, rotate: -40, className: "top-21 right-7.5" },
    ],
  },
  rb: {
    block: "bg-block-pink",
    description: "画面とデータをつなぐAPIを考える",
    words: "画面がほしいものだけを、決まった形で返す。それがAPIの仕事だよ。",
    shape: {
      shape: "blueberry",
      ink: "pink",
      size: 256,
      className: "-bottom-13.5 -left-12",
    },
    fruits: [
      {
        item: "blueberry",
        size: 112,
        rotate: -12,
        className: "-top-9 -right-1",
      },
      {
        item: "blueberry",
        size: 56,
        rotate: 12,
        className: "top-17.5 right-27 max-[24rem]:hidden lg:max-[90rem]:hidden",
      },
      { item: "leaf", size: 48, rotate: -35, className: "top-22 right-6.5" },
      {
        item: "leaf",
        size: 40,
        rotate: 20,
        className: "top-3.5 right-33 max-[24rem]:hidden lg:max-[90rem]:hidden",
      },
    ],
  },
};

/** ジャミーの区画。ホバーできる広い画面では、吹き出しをホバーかフォーカスで出す */
export function JammyCard({ jammy }: JammyCardProps) {
  const nameId = useId();
  const { name, jam } = JAMMIES[jammy];
  const { block, description, words, shape, fruits } = CARDS[jammy];

  return (
    <article
      aria-labelledby={nameId}
      // 吹き出しを、キーボードでも出せるようにする
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={cn(
        "group relative isolate flex min-h-100 flex-col items-start gap-3 overflow-hidden p-8 focus-visible:-outline-offset-3 md:max-lg:odd:border-r-2 max-lg:[&:not(:last-child)]:border-b-2 lg:[&:not(:last-child)]:border-r-2",
        block,
      )}
    >
      <JamShape {...shape} className={cn("absolute -z-10", shape.className)} />
      {/* 名前に重ならないよう、広い画面では右へずらし、区画が狭いときは左の果物を隠す */}
      <div className="absolute inset-y-0 right-0 -z-10 lg:-right-7.5">
        {fruits.map((fruit) => (
          <Illustration
            key={`${fruit.item}-${fruit.size}`}
            {...fruit}
            className={cn("absolute", fruit.className)}
          />
        ))}
      </div>
      <h3 id={nameId} className="font-display text-4xl leading-12">
        {name}
      </h3>
      <JamTag>{jam}</JamTag>
      <p className="text-body-sm">{description}</p>
      <Bubble
        tail="right"
        className="absolute bottom-8 left-6 z-10 w-44 transition-opacity duration-300 md:[@media(hover:hover)]:opacity-0 md:[@media(hover:hover)]:group-hover:opacity-100 md:[@media(hover:hover)]:group-focus-visible:opacity-100"
      >
        {words}
      </Bubble>
      <Jammy
        jammy={jammy}
        size={208}
        tilt={6}
        decorative
        className="absolute right-9 -bottom-11.5 transition-[rotate] duration-300 group-hover:rotate-2 max-[24rem]:-right-8 lg:-right-17 xl:-right-8 min-[90rem]:right-1.5"
      />
    </article>
  );
}
