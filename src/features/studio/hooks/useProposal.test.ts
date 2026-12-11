import { act, renderHook, waitFor } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useProposal } from "@/features/studio/hooks/useProposal";
import { requestProposal, SampleError } from "@/lib/jammySamples";
import type { PageItem, Proposal, Work } from "@/types/work";

vi.mock("@/lib/jammySamples", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  requestProposal: vi.fn(),
}));

const requestMock = vi.mocked(requestProposal);

const proposal: Proposal<"mappy"> = {
  jammy: "mappy",
  items: [{ id: "home", name: "ホーム", purpose: "見る", kind: "page" }],
  message: "画面を考えたよ",
  status: "proposed",
};

const work: Work = {
  id: "work",
  idea: "読書の記録",
  title: "読書の記録",
  sampleId: "reading",
  current: "mappy",
  proposals: {},
  createdAt: "2026-12-01T00:00:00.000Z",
  updatedAt: "2026-12-01T00:00:00.000Z",
};

function renderProposal(initial: Work) {
  return renderHook(() => {
    const [current, setCurrent] = useState(initial);
    return useProposal(current, "mappy", setCurrent);
  });
}

beforeEach(() => {
  requestMock.mockReset();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useProposal", () => {
  it("[2101] 提案がなければ、読み込んで作品に入れる", async () => {
    requestMock.mockResolvedValue(proposal);
    const { result } = renderProposal(work);

    expect(result.current.proposal).toBeUndefined();
    await waitFor(() => {
      expect(result.current.proposal).toEqual(proposal);
    });
    expect(requestMock).toHaveBeenCalledOnce();
  });

  it("[2101] 保存した提案があれば、読み込まない", () => {
    const { result } = renderProposal({
      ...work,
      proposals: { mappy: proposal },
    });

    expect(result.current.proposal).toEqual(proposal);
    expect(requestMock).not.toHaveBeenCalled();
  });

  it("[2104] 失敗したあとに読み直せる", async () => {
    requestMock.mockRejectedValueOnce(new SampleError("load"));
    const { result } = renderProposal(work);
    await waitFor(() => {
      expect(result.current.error?.kind).toBe("load");
    });

    requestMock.mockResolvedValue(proposal);
    act(() => {
      result.current.retry();
    });

    expect(result.current.error).toBeUndefined();
    await waitFor(() => {
      expect(result.current.proposal).toEqual(proposal);
    });
  });

  it("[2301][2302] 作り直すと、直した項目を渡して読み直す", async () => {
    const added: PageItem = {
      id: "new",
      name: "設定",
      purpose: "切り替える",
      kind: "page",
    };
    const { result } = renderProposal({
      ...work,
      proposals: {
        mappy: {
          ...proposal,
          status: "stale",
          items: [
            { ...added, id: "sample", reason: "サンプルの項目だよ" },
            added,
          ],
        },
      },
    });
    requestMock.mockResolvedValue(proposal);

    await act(async () => {
      expect(await result.current.regenerate()).toBe(true);
    });

    expect(requestMock.mock.calls[0]?.[0].keep).toEqual([added]);
    expect(result.current.proposal).toEqual(proposal);
  });

  it("[2303][2304] 作り直しの間も、失敗したあとも、前の提案を返す", async () => {
    const { result } = renderProposal({
      ...work,
      proposals: { mappy: proposal },
    });
    let fail: (error: Error) => void = () => {};
    requestMock.mockReturnValue(
      new Promise((_, reject) => {
        fail = reject;
      }),
    );

    act(() => {
      void result.current.regenerate();
    });
    expect(result.current.isLoading).toBe(true);
    expect(result.current.proposal).toEqual(proposal);

    act(() => {
      fail(new SampleError("load"));
    });
    await waitFor(() => {
      expect(result.current.error?.kind).toBe("load");
    });
    expect(result.current.isLoading).toBe(false);
    expect(result.current.proposal).toEqual(proposal);
  });
});
