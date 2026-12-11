import { ArrowRight, CircleAlert } from "lucide-react";
import { type SubmitEvent, useId, useRef, useState } from "react";

import { Button } from "@/components/my/action/Button";
import { SampleChip } from "@/components/my/action/SampleChip";
import { SAMPLE_IDEAS } from "@/lib/jammySamples";

type IdeaFieldProps = {
  /** 1〜400文字のアイデアを、前後の空白を除いて渡す */
  onSubmit: (idea: string) => void;
  submitting: boolean;
};

const MAX_LENGTH = 400;

const SAMPLES = [
  { label: "読書記録", idea: SAMPLE_IDEAS.reading },
  { label: "サークルの出欠", idea: SAMPLE_IDEAS.circle },
  { label: "レシピ共有", idea: SAMPLE_IDEAS.recipe },
];

/** 絵文字も1文字と数える */
function countCharacters(text: string) {
  return Array.from(text).length;
}

function validate(idea: string) {
  if (idea === "") return "アイデアを入力してください";
  if (countCharacters(idea) > MAX_LENGTH)
    return `アイデアは${MAX_LENGTH}文字以内で入力してください`;
  return undefined;
}

/** アイデアの入力、見本、送信 */
export function IdeaField({ onSubmit, submitting }: IdeaFieldProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const countId = `${id}-count`;
  const errorId = `${id}-error`;
  const samplesId = `${id}-samples`;
  const fieldRef = useRef<HTMLTextAreaElement>(null);
  const [idea, setIdea] = useState("");
  const [error, setError] = useState<string>();
  const count = countCharacters(idea.trim());
  const remaining = MAX_LENGTH - count;

  function change(next: string) {
    setIdea(next);
    setError(undefined);
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = idea.trim();
    const reason = validate(trimmed);
    setError(reason);
    if (reason) fieldRef.current?.focus();
    else onSubmit(trimmed);
  }

  return (
    <form
      noValidate
      aria-label="アイデアの入力"
      onSubmit={handleSubmit}
      className="flex flex-col gap-4"
    >
      <label htmlFor={id} className="w-fit font-display text-heading-3">
        どんなアプリを作りたい？
      </label>
      <textarea
        ref={fieldRef}
        id={id}
        name="idea"
        rows={4}
        autoComplete="off"
        placeholder="例：読んだ本の感想を記録して、友だちとおすすめし合えるアプリ"
        value={idea}
        onChange={(event) => {
          change(event.target.value);
        }}
        aria-required
        aria-invalid={error !== undefined}
        aria-describedby={`${error ? `${errorId} ` : ""}${hintId} ${countId}`}
        className="min-h-32 w-full resize-y border-2 bg-input p-4"
      />
      {error ? (
        <p
          id={errorId}
          role="alert"
          className="flex items-center gap-2 text-body-sm font-bold"
        >
          <CircleAlert className="size-5 shrink-0" aria-hidden />
          {error}
        </p>
      ) : null}
      <div className="flex justify-between gap-4 text-body-sm">
        <p id={hintId}>個人情報は書かないでください</p>
        <p id={countId}>
          <span className="font-en tracking-wide" aria-hidden>
            {count} / {MAX_LENGTH}
          </span>
          <span className="sr-only">
            {remaining >= 0
              ? `残り${remaining}文字`
              : `${MAX_LENGTH}文字を${-remaining}文字超えています`}
          </span>
        </p>
      </div>
      <div
        role="group"
        aria-labelledby={samplesId}
        className="flex flex-wrap items-center gap-2"
      >
        <span id={samplesId} className="text-body-sm font-bold">
          見本
        </span>
        {SAMPLES.map((sample) => (
          <SampleChip
            key={sample.label}
            onClick={() => {
              change(sample.idea);
            }}
          >
            {sample.label}
          </SampleChip>
        ))}
      </div>
      <Button
        type="submit"
        variant="primary"
        icon={ArrowRight}
        disabled={submitting}
        className="w-full justify-between"
      >
        ジャミーに渡す
      </Button>
      <p className="max-w-96 text-caption">
        提案はダミーのサンプルです。見本のほかのアイデアには、共通のサンプルを返します。入力した内容は外部に送りません。
      </p>
    </form>
  );
}
