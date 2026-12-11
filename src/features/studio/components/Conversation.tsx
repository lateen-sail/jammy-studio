import type { Ref } from "react";

import { Bubble } from "@/components/my/display/Bubble";
import type { Turn } from "@/features/studio/hooks/useAnswer";

type ConversationProps = {
  turns: Turn[];
  lastTurnRef: Ref<HTMLDivElement>;
};

/** 聞いた質問と、ジャミーの答え */
export function Conversation({ turns, lastTurnRef }: ConversationProps) {
  const answers = new Map(
    turns
      .filter(({ role }) => role === "jammy")
      .map((turn) => [turn.questionId, turn]),
  );
  const asked = turns.filter(({ role }) => role === "learner");
  const last = answers.get(asked.at(-1)?.questionId ?? "");

  return (
    <>
      {asked.map(({ questionId, text }, index) => {
        const answer = answers.get(questionId);
        return (
          <div
            key={questionId}
            ref={index === asked.length - 1 ? lastTurnRef : undefined}
            role="group"
            aria-label={text}
            tabIndex={-1}
            className="flex flex-col gap-4 focus-visible:outline-none"
          >
            <Bubble tail="right" tone="learner" className="ml-10 self-end">
              {text}
            </Bubble>
            {answer ? (
              <Bubble tail="left" className="self-start">
                {answer.text}
                {/* 表示の途中で吹き出しの大きさが変わらないようにする */}
                <span className="invisible">{answer.rest}</span>
              </Bubble>
            ) : null}
          </div>
        );
      })}
      {/* 数文字ずつ読まれないよう、答えの全文を1回だけ伝える */}
      <div role="status" className="sr-only">
        {last ? `${last.text}${last.rest}` : null}
      </div>
    </>
  );
}
