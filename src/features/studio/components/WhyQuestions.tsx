import { useId } from "react";

import { SampleChip } from "@/components/my/action/SampleChip";
import { JAMMIES } from "@/components/my/art/jammies";
import type { WhyQuestion } from "@/types/sample";
import type { JammyKey } from "@/types/work";

type WhyQuestionsProps = {
  jammy: JammyKey;
  questions: WhyQuestion[];
  askedIds: string[];
  onAsk: (question: WhyQuestion) => void;
  disabled: boolean;
};

/** 「なぜ？」の質問のボタン */
export function WhyQuestions({
  jammy,
  questions,
  askedIds,
  onAsk,
  disabled,
}: WhyQuestionsProps) {
  const labelId = useId();

  return (
    <div
      role="group"
      aria-labelledby={labelId}
      className="flex flex-col items-start gap-2"
    >
      <p id={labelId} className="text-body-sm font-bold">
        {JAMMIES[jammy].name}に「なぜ？」を聞く
      </p>
      {questions.map((question) => (
        <SampleChip
          key={question.id}
          aria-pressed={askedIds.includes(question.id)}
          // disabled にすると、押したボタンからフォーカスが外れる
          aria-disabled={disabled}
          className="bg-input aria-disabled:opacity-50 aria-pressed:bg-block-yellow"
          onClick={() => {
            if (!disabled) onAsk(question);
          }}
        >
          {question.question}
        </SampleChip>
      ))}
    </div>
  );
}
