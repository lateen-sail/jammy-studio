import { cn } from "cn";
import { type Ref, useRef } from "react";

import { JAMMIES } from "@/components/my/art/jammies";
import { Jammy } from "@/components/my/art/Jammy";
import { JamShape } from "@/components/my/art/JamShape";
import { Bubble } from "@/components/my/display/Bubble";
import { JamTag } from "@/components/my/display/JamTag";
import { LoadError } from "@/components/my/feedback/LoadError";
import { Conversation } from "@/features/studio/components/Conversation";
import { WhyQuestions } from "@/features/studio/components/WhyQuestions";
import type { useAnswer } from "@/features/studio/hooks/useAnswer";
import type { JammyKey } from "@/types/work";

type JammyTalkProps = {
  jammy: JammyKey;
  /** ジャミーのせりふ */
  message: string;
  answer: ReturnType<typeof useAnswer>;
  /** 最後に聞いた質問と答え */
  lastTurnRef: Ref<HTMLDivElement>;
};

const BLOCKS = {
  mappy: { className: "bg-block-green", shape: "orange", ink: "green" },
  jenity: { className: "bg-block-blue", shape: "strawberry", ink: "blue" },
  rb: { className: "bg-block-pink", shape: "blueberry", ink: "pink" },
} as const;

/** 担当のジャミーと話す列 */
export function JammyTalk({
  jammy,
  message,
  answer,
  lastTurnRef,
}: JammyTalkProps) {
  const { name, jam } = JAMMIES[jammy];
  const { className, shape, ink } = BLOCKS[jammy];

  const asideRef = useRef<HTMLElement>(null);
  const { questions, error, retry, turns, askedIds, ask, isAnswering } = answer;

  return (
    <aside
      ref={asideRef}
      tabIndex={-1}
      aria-label={`${name}と話す`}
      className={cn(
        "relative isolate overflow-clip focus-visible:outline-none max-lg:border-b-2 lg:border-r-2",
        className,
      )}
    >
      <JamShape
        shape={shape}
        ink={ink}
        size={256}
        className="absolute -right-9 -bottom-9 -z-10"
      />
      {/* 広い画面では、長い一覧を見ている間も会話が見えるようにする */}
      <div className="flex flex-col gap-4 px-6 py-10 md:px-10 lg:sticky lg:top-0 lg:max-h-dvh lg:overflow-y-auto">
        <div className="flex items-end gap-4">
          <Jammy
            jammy={jammy}
            size={128}
            decorative
            className="transition-[rotate] duration-300 hover:-rotate-3"
          />
          <div className="flex flex-col gap-2 pb-2">
            <h2 className="font-display text-heading-2">{name}</h2>
            <JamTag>{jam}</JamTag>
          </div>
        </div>
        <Bubble tail="left">{message}</Bubble>
        <Conversation key={jammy} turns={turns} lastTurnRef={lastTurnRef} />
        {error ? (
          <LoadError
            jammy={jammy}
            error={error}
            onRetry={() => {
              // ボタンがなくなるため、フォーカスを話す列に移す
              asideRef.current?.focus({ preventScroll: true });
              retry();
            }}
          />
        ) : null}
        {questions.length > 0 ? (
          <WhyQuestions
            jammy={jammy}
            questions={questions}
            askedIds={askedIds}
            onAsk={ask}
            disabled={isAnswering}
          />
        ) : null}
      </div>
    </aside>
  );
}
