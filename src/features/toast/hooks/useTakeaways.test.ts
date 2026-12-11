import { act, renderHook, waitFor } from "@testing-library/react";
import { useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useTakeaways } from "@/features/toast/hooks/useTakeaways";
import { requestTakeaways, SampleError } from "@/lib/jammySamples";
import type { Takeaway, Work } from "@/types/work";

vi.mock("@/lib/jammySamples", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  requestTakeaways: vi.fn(),
}));

const requestMock = vi.mocked(requestTakeaways);
const takeaways: Takeaway[] = [{ jammy: "mappy", text: "画面から考えるよ" }];
const work: Work = {
  id: "work",
  idea: "読書の記録",
  title: "読書の記録",
  sampleId: "reading",
  current: "rb",
  proposals: {},
  createdAt: "2026-12-01T00:00:00.000Z",
  updatedAt: "2026-12-01T00:00:00.000Z",
};

function renderTakeaways(initial: Work) {
  return renderHook(() => {
    const [current, setCurrent] = useState(initial);
    return { work: current, ...useTakeaways(current, setCurrent) };
  });
}

beforeEach(() => {
  requestMock.mockReset();
});

describe("useTakeaways", () => {
  it("[2702] 学んだポイントを読み込み、作品に入れる", async () => {
    requestMock.mockResolvedValue(takeaways);
    const { result } = renderTakeaways(work);
    expect(result.current.status).toBe("thinking");

    await waitFor(() => {
      expect(result.current.status).toBe("done");
    });

    expect(result.current.work.takeaways).toEqual(takeaways);
    expect(requestMock.mock.calls[0]?.[0]).toBe("reading");
  });

  it("[2702] 保存した学んだポイントがあれば、読み込まない", () => {
    const { result } = renderTakeaways({ ...work, takeaways });

    expect(result.current.status).toBe("done");
    expect(requestMock).not.toHaveBeenCalled();
  });

  it("[2703] 失敗したあとに読み直せる", async () => {
    requestMock.mockRejectedValueOnce(new SampleError("load"));
    const { result } = renderTakeaways(work);
    await waitFor(() => {
      expect(result.current.error?.kind).toBe("load");
    });
    expect(result.current.status).toBe("error");
    requestMock.mockResolvedValue(takeaways);

    act(() => {
      result.current.retry();
    });

    expect(result.current.status).toBe("thinking");
    await waitFor(() => {
      expect(result.current.status).toBe("done");
    });
  });
});
