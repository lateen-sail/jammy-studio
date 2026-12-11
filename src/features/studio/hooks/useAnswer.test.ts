import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useAnswer } from "@/features/studio/hooks/useAnswer";
import { requestQuestions, SampleError } from "@/lib/jammySamples";
import type { WhyQuestion } from "@/types/sample";
import type { JammyKey, Work } from "@/types/work";

vi.mock("@/lib/jammySamples", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  requestQuestions: vi.fn(),
}));

const requestMock = vi.mocked(requestQuestions);

function question(id: string): WhyQuestion {
  return {
    id,
    jammy: "mappy",
    question: `${id}は、なぜ？`,
    answer: "だからだよ！😀".repeat(5),
  };
}
const FIRST = question("q1");
const SECOND = question("q2");

const proposal = { items: [], message: "", status: "confirmed" } as const;
const work: Work = {
  id: "work",
  idea: "読書の記録",
  title: "読書の記録",
  sampleId: "reading",
  current: "mappy",
  proposals: {
    mappy: { ...proposal, jammy: "mappy", items: [] },
    jenity: { ...proposal, jammy: "jenity", items: [] },
  },
  createdAt: "2026-12-01T00:00:00.000Z",
  updatedAt: "2026-12-01T00:00:00.000Z",
};

function stubReducedMotion(matches: boolean) {
  vi.stubGlobal("matchMedia", () => ({ matches }));
}

async function renderAnswer() {
  const view = renderHook(
    ({ jammy }: { jammy: JammyKey }) => useAnswer(work, jammy),
    { initialProps: { jammy: "mappy" } },
  );
  await waitFor(() => {
    expect(view.result.current.questions).toHaveLength(2);
  });
  return view;
}

beforeEach(() => {
  requestMock.mockReset();
  requestMock.mockResolvedValue([FIRST, SECOND]);
  stubReducedMotion(true);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("useAnswer", () => {
  it("[2602] 答えを数文字ずつ表示し、終わるまで次を聞けない", async () => {
    stubReducedMotion(false);
    const { result } = await renderAnswer();
    vi.useFakeTimers();

    act(() => {
      result.current.ask(FIRST);
    });
    expect(result.current.isAnswering).toBe(true);
    expect(result.current.turns).toMatchObject([
      { role: "learner", text: FIRST.question },
      { role: "jammy", text: "", rest: FIRST.answer },
    ]);

    act(() => {
      vi.advanceTimersByTime(200);
      result.current.ask(SECOND);
    });
    const [, answer] = result.current.turns;
    expect(answer?.text).not.toBe("");
    expect([answer?.text, answer?.rest].join("")).toBe(FIRST.answer);
    expect(result.current.turns).toHaveLength(2);

    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(result.current.isAnswering).toBe(false);
    expect(result.current.turns[1]).toMatchObject({
      text: FIRST.answer,
      rest: "",
    });
  });

  it("[2604] 動きを減らす設定では、すぐに全文を出す", async () => {
    const { result } = await renderAnswer();

    act(() => {
      result.current.ask(FIRST);
    });

    expect(result.current.isAnswering).toBe(false);
    expect(result.current.turns[1]).toMatchObject({ text: FIRST.answer });
  });

  it("[2602] 同じ質問をもう一度聞くと、会話の最後に出し直す", async () => {
    const { result } = await renderAnswer();
    for (const asked of [FIRST, SECOND, FIRST]) {
      act(() => {
        result.current.ask(asked);
      });
    }

    expect(
      result.current.turns
        .filter(({ role }) => role === "learner")
        .map(({ text }) => text),
    ).toEqual([SECOND.question, FIRST.question]);
    expect(result.current.askedIds).toEqual(["q2", "q1"]);
  });

  it("[2602] 会話はジャミーごとに分かれ、ステップを戻っても残る", async () => {
    const { result, rerender } = await renderAnswer();
    act(() => {
      result.current.ask(FIRST);
    });

    rerender({ jammy: "jenity" });
    expect(result.current.turns).toEqual([]);
    await waitFor(() => {
      expect(result.current.questions).toHaveLength(2);
    });

    rerender({ jammy: "mappy" });
    expect(result.current.turns).toHaveLength(2);
  });

  it("[2605] 質問を読み込めなければ error を返し、retry で読み直せる", async () => {
    requestMock.mockRejectedValueOnce(new SampleError("load"));
    const { result } = renderHook(() => useAnswer(work, "mappy"));
    await waitFor(() => {
      expect(result.current.error?.kind).toBe("load");
    });

    act(() => {
      result.current.retry();
    });

    await waitFor(() => {
      expect(result.current.questions).toHaveLength(2);
    });
    expect(result.current.error).toBeUndefined();
  });

  it("[2605] 提案がまだなければ、質問を読み込まない", () => {
    renderHook(() => useAnswer({ ...work, proposals: {} }, "mappy"));

    expect(requestMock).not.toHaveBeenCalled();
  });
});
