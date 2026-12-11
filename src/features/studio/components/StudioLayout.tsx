import { type ReactNode, useId } from "react";

import { JAMMIES } from "@/components/my/art/jammies";
import { Spread } from "@/components/my/display/Spread";
import { JammyTalk } from "@/features/studio/components/JammyTalk";
import { SampleNotice } from "@/features/studio/components/SampleNotice";
import { StepNav } from "@/features/studio/components/StepNav";
import type { JammyKey, Work } from "@/types/work";

type StudioLayoutProps = {
  work: Work;
  step: JammyKey;
  /** 提案の列の中身 */
  children?: ReactNode;
};

const HEADINGS = {
  mappy: { emphasis: "画面", rest: "のつながり" },
  jenity: { emphasis: "データ", rest: "のかたち" },
  rb: { emphasis: "API", rest: "のやりとり" },
} as const;

/** 作品の名前、ステップ、ジャミーと話す列、提案の列 */
export function StudioLayout({ work, step, children }: StudioLayoutProps) {
  const headingId = useId();
  const { emphasis, rest } = HEADINGS[step];

  return (
    <>
      <div className="grid border-b-2 lg:grid-cols-[1fr_auto]">
        <div className="min-w-0 px-6 py-5 max-lg:border-b-2 md:px-10 lg:border-r-2">
          <p className="text-body-sm font-bold">作品</p>
          <h1 className="font-display text-heading-2 wrap-anywhere">
            {work.title}
          </h1>
        </div>
        <StepNav work={work} current={step} />
      </div>
      <div className="grid border-b-2 lg:min-h-128 lg:grid-cols-[24rem_1fr]">
        <JammyTalk
          jammy={step}
          message={work.proposals[step]?.message ?? JAMMIES[step].motto}
        />
        <section
          aria-labelledby={headingId}
          className="flex min-w-0 flex-col gap-8 px-6 py-10 md:px-10"
        >
          <div className="flex flex-wrap items-end justify-between gap-x-3">
            <h2 id={headingId} className="font-display text-heading-2">
              <Spread key={step} color="yellow">
                {emphasis}
              </Spread>
              {rest}
            </h2>
            <SampleNotice />
          </div>
          {children}
        </section>
      </div>
    </>
  );
}
