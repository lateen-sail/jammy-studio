import { cn } from "cn";
import { type ComponentProps, useId, useRef } from "react";

import { JAMMIES } from "@/components/my/art/jammies";
import { Jammy } from "@/components/my/art/Jammy";
import { JamShape } from "@/components/my/art/JamShape";
import { Bubble } from "@/components/my/display/Bubble";
import { Spread } from "@/components/my/display/Spread";
import { LoadError } from "@/components/my/feedback/LoadError";
import { Thinking } from "@/components/my/feedback/Thinking";
import type { useTakeaways } from "@/features/toast/hooks/useTakeaways";
import type { JammyKey } from "@/types/work";

type TakeawaysProps = Omit<ReturnType<typeof useTakeaways>, "status">;

type Block = {
  className: string;
  shape: Pick<ComponentProps<typeof JamShape>, "shape" | "ink">;
};

const BLOCKS: Record<JammyKey, Block> = {
  mappy: {
    className: "bg-block-green",
    shape: { shape: "orange", ink: "green" },
  },
  jenity: {
    className: "bg-block-blue",
    shape: { shape: "strawberry", ink: "blue" },
  },
  rb: {
    className: "bg-block-pink",
    shape: { shape: "blueberry", ink: "pink" },
  },
};

/** 3人のジャミーの学んだポイント */
export function Takeaways({ takeaways, error, retry }: TakeawaysProps) {
  const headingId = useId();
  const sectionRef = useRef<HTMLElement>(null);

  return (
    <section
      ref={sectionRef}
      tabIndex={-1}
      aria-labelledby={headingId}
      className="border-b-2 focus-visible:outline-none"
    >
      <h2
        id={headingId}
        className="border-b-2 bg-block-yellow px-6 py-6 font-display text-heading-2 md:px-10"
      >
        <span className="inline-block">ジャミーたちから、</span>
        <Spread color="yellow">今日のポイント</Spread>
      </h2>
      {takeaways ? (
        <div className="grid md:grid-cols-3">
          {takeaways.map(({ jammy, text }) => {
            const { className, shape } = BLOCKS[jammy];
            return (
              <article
                key={jammy}
                className={cn(
                  "group relative isolate flex flex-col justify-between gap-4 overflow-hidden p-6 md:p-8 max-md:[&:not(:last-child)]:border-b-2 md:[&:not(:last-child)]:border-r-2",
                  className,
                )}
              >
                <JamShape
                  {...shape}
                  size={224}
                  className="absolute -right-13.5 -bottom-23 -z-10"
                />
                <Bubble tail="bottom" className="wrap-anywhere">
                  {text}
                </Bubble>
                {/* 吹き出しのしっぽの下に、ジャミーを立たせる */}
                <div className="flex items-end justify-end gap-3">
                  <p className="font-display text-heading-2">
                    {JAMMIES[jammy].name}
                  </p>
                  <Jammy
                    jammy={jammy}
                    size={96}
                    decorative
                    className="transition-[rotate] duration-300 group-hover:-rotate-3"
                  />
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="px-6 py-10 md:px-10">
          {error ? (
            <LoadError
              jammy="mappy"
              error={error}
              onRetry={() => {
                // ボタンがなくなるため、フォーカスを移す
                sectionRef.current?.focus({ preventScroll: true });
                retry();
              }}
            />
          ) : (
            <Thinking jammy="mappy" message="学んだポイントをまとめているよ" />
          )}
        </div>
      )}
    </section>
  );
}
