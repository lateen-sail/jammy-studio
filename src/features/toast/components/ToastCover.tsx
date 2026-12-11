import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

import { Illustration } from "@/components/my/art/Illustration";
import { JamShape } from "@/components/my/art/JamShape";
import { JamTag } from "@/components/my/display/JamTag";
import { Spread } from "@/components/my/display/Spread";
import type { Work } from "@/types/work";

type ToastCoverProps = { work: Work };

/** 設計書の表紙と、件数の札 */
export function ToastCover({ work }: ToastCoverProps) {
  const { mappy, jenity, rb } = work.proposals;

  return (
    <section className="relative isolate overflow-hidden border-b-2 bg-block-orange">
      <JamShape
        shape="splat"
        ink="orange"
        size={384}
        className="absolute -top-11 -left-15 -z-10 -rotate-12"
      />
      {/* 題名が長くても、絵を表紙の下の端にそろえる */}
      <div className="absolute inset-x-0 bottom-0 -z-10 h-72 lg:left-auto lg:w-100">
        <Illustration
          item="toast"
          size={300}
          rotate={6}
          className="absolute -bottom-5 left-[calc(50%-100px)] size-50 lg:right-16 lg:-bottom-12 lg:left-auto lg:size-75"
        />
        <Illustration
          item="strawberry"
          size={64}
          rotate={20}
          className="absolute top-10 right-7 max-lg:hidden"
        />
        <Illustration
          item="blueberry"
          size={48}
          rotate={-12}
          className="absolute top-31 right-32 max-lg:hidden"
        />
        <Illustration
          item="leaf"
          size={48}
          rotate={20}
          className="absolute top-6 right-35 max-lg:hidden"
        />
      </div>
      <Illustration
        item="leaf"
        size={48}
        rotate={20}
        className="absolute top-6 right-7 -z-10 lg:hidden"
      />
      <div className="flex flex-col items-start gap-5 px-6 pt-10 pb-50 md:px-10 lg:min-h-72 lg:py-14 lg:pr-100">
        <Link
          to="/studio/$workId"
          params={{ workId: work.id }}
          search={{ step: "rb" }}
          className="group flex items-center gap-2 text-body-sm font-bold decoration-2 hover:underline hover:decoration-wavy"
        >
          <ArrowLeft
            className="size-4 transition-transform group-hover:-translate-x-1"
            strokeWidth={2.5}
            aria-hidden
          />
          ステップに戻る
        </Link>
        <h1 className="font-display text-heading-1 wrap-anywhere">
          {work.title}の<Spread color="orange">設計書</Spread>
        </h1>
        <div className="flex flex-wrap gap-3">
          <JamTag>画面 {mappy?.items.length ?? 0}</JamTag>
          <JamTag className="rotate-2">
            テーブル {jenity?.items.length ?? 0}
          </JamTag>
          <JamTag className="-rotate-1">API {rb?.items.length ?? 0}</JamTag>
        </div>
      </div>
    </section>
  );
}
