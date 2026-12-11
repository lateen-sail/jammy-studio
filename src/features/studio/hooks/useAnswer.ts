import { useCallback, useEffect, useState } from "react";

import { requestQuestions, SampleError } from "@/lib/jammySamples";
import { prefersReducedMotion } from "@/lib/prefersReducedMotion";
import type { WhyQuestion } from "@/types/sample";
import type { JammyKey, Work } from "@/types/work";

/** 1回に足す文字数と、足す間隔 */
const TYPING_LENGTH = 3;
const TYPING_MS = 60;

export type Turn = {
  role: "learner" | "jammy";
  questionId: string;
  text: string;
  /** まだ表示していない続き */
  rest: string;
};

type Loaded = {
  /** 読み込んだサンプルとジャミー */
  key: string;
  questions: WhyQuestion[];
  error?: SampleError;
};

type Typing = { jammy: JammyKey; question: WhyQuestion; length: number };

/** 担当のジャミーの質問を読み込む。失敗の表示が提案と重ならないよう、提案のあとに読み込む */
function useQuestions(work: Work, jammy: JammyKey) {
  const { sampleId } = work;
  const key = `${sampleId}-${jammy}`;
  const hasProposal = work.proposals[jammy] !== undefined;
  const [loaded, setLoaded] = useState<Loaded>();
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!hasProposal) return;
    let isStale = false;
    requestQuestions({ sampleId, jammy }).then(
      (questions) => {
        if (!isStale) setLoaded({ key, questions });
      },
      (caught: unknown) => {
        if (isStale) return;
        const error =
          caught instanceof SampleError
            ? caught
            : new SampleError("load", { cause: caught });
        setLoaded({ key, questions: [], error });
      },
    );
    return () => {
      isStale = true;
    };
  }, [attempt, hasProposal, jammy, key, sampleId]);

  const retry = useCallback(() => {
    setLoaded(undefined);
    setAttempt((count) => count + 1);
  }, []);

  const isLoaded = loaded?.key === key;
  return {
    questions: isLoaded ? loaded.questions : [],
    error: isLoaded ? loaded.error : undefined,
    retry,
  };
}

/** 答えを少しずつ表示するために、表示した文字数を進める */
function useTyping() {
  const [typing, setTyping] = useState<Typing>();
  const isTyping = typing !== undefined;

  useEffect(() => {
    if (!isTyping) return;
    const timer = setInterval(() => {
      setTyping((current) => {
        if (!current) return undefined;
        const length = current.length + TYPING_LENGTH;
        const isDone = length >= Array.from(current.question.answer).length;
        return isDone ? undefined : { ...current, length };
      });
    }, TYPING_MS);
    return () => {
      clearInterval(timer);
    };
  }, [isTyping]);

  return { typing, setTyping };
}

/** ジャミーに「なぜ？」を聞き、答えを少しずつ表示する。会話は画面を開いている間だけ持つ */
export function useAnswer(work: Work, jammy: JammyKey) {
  const { questions, error, retry } = useQuestions(work, jammy);
  const { typing, setTyping } = useTyping();
  const [history, setHistory] = useState<
    Partial<Record<JammyKey, WhyQuestion[]>>
  >({});
  const asked = history[jammy] ?? [];
  const typed = typing?.jammy === jammy ? typing : undefined;
  const isAnswering = typed !== undefined;

  function ask(question: WhyQuestion) {
    if (isAnswering) return;
    setHistory((current) => ({
      ...current,
      // 聞いたことのある質問は、会話の最後に出し直す
      [jammy]: [
        ...(current[jammy] ?? []).filter(({ id }) => id !== question.id),
        question,
      ],
    }));
    setTyping(
      prefersReducedMotion() ? undefined : { jammy, question, length: 0 },
    );
  }

  const turns = asked.flatMap(({ id, question, answer }): Turn[] => {
    const letters = Array.from(answer);
    const length = typed?.question.id === id ? typed.length : letters.length;
    return [
      { role: "learner", questionId: id, text: question, rest: "" },
      {
        role: "jammy",
        questionId: id,
        text: letters.slice(0, length).join(""),
        rest: letters.slice(length).join(""),
      },
    ];
  });

  return {
    questions,
    error,
    retry,
    turns,
    askedIds: asked.map(({ id }) => id),
    ask,
    isAnswering,
  };
}
