import "fake-indexeddb/auto";

import { act, renderHook, waitFor } from "@testing-library/react";
import { clear } from "idb-keyval";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useWork } from "@/hooks/useWork";
import { workStorage } from "@/lib/workStorage";
import type { PageItem, Work } from "@/types/work";

const home: PageItem = {
  id: "home",
  name: "ホーム",
  purpose: "最近の記録を見る",
  kind: "page",
};

function confirmWithEdit(work: Work): Work {
  return {
    ...work,
    current: "jenity",
    proposals: {
      mappy: {
        jammy: "mappy",
        items: [{ ...home, name: "トップ" }],
        message: "画面を考えたよ",
        status: "confirmed",
      },
    },
  };
}

beforeEach(async () => {
  await clear();
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("useWork", () => {
  it("ない作品は notFound になる", async () => {
    const { result } = renderHook(() => useWork("missing"));

    expect(result.current.status).toBe("loading");
    await waitFor(() => {
      expect(result.current.status).toBe("notFound");
    });
  });

  it("[1202] update のたびに updatedAt が新しくなり、保存される", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-01T00:00:00Z"));
    const created = await workStorage.create("読書の記録", "reading");
    const { result } = renderHook(() => useWork(created.id));
    await waitFor(() => {
      expect(result.current.status).toBe("ready");
    });

    vi.setSystemTime(new Date("2026-12-02T00:00:00Z"));
    act(() => {
      result.current.update(confirmWithEdit);
    });
    expect(result.current.work?.updatedAt).toBe("2026-12-02T00:00:00.000Z");
    await waitFor(async () => {
      expect((await workStorage.get(created.id))?.updatedAt).toBe(
        "2026-12-02T00:00:00.000Z",
      );
    });

    vi.setSystemTime(new Date("2026-12-03T00:00:00Z"));
    act(() => {
      result.current.update((work) => ({ ...work, current: "rb" }));
    });
    await waitFor(async () => {
      expect(await workStorage.get(created.id)).toMatchObject({
        current: "rb",
        updatedAt: "2026-12-03T00:00:00.000Z",
      });
    });
  });

  it("[1203] 読み込み直しても、確定した提案と直した内容が残る", async () => {
    const created = await workStorage.create("読書の記録", "reading");
    const first = renderHook(() => useWork(created.id));
    await waitFor(() => {
      expect(first.result.current.status).toBe("ready");
    });
    act(() => {
      first.result.current.update(confirmWithEdit);
    });
    await waitFor(async () => {
      expect((await workStorage.get(created.id))?.proposals.mappy?.status).toBe(
        "confirmed",
      );
    });
    first.unmount();

    const second = renderHook(() => useWork(created.id));
    await waitFor(() => {
      expect(second.result.current.status).toBe("ready");
    });
    expect(second.result.current.work?.proposals.mappy).toEqual({
      jammy: "mappy",
      items: [{ ...home, name: "トップ" }],
      message: "画面を考えたよ",
      status: "confirmed",
    });
  });

  it("保存に失敗しても、画面の作品は変わる", async () => {
    const created = await workStorage.create("読書の記録", "reading");
    const { result } = renderHook(() => useWork(created.id));
    await waitFor(() => {
      expect(result.current.status).toBe("ready");
    });
    vi.spyOn(workStorage, "save").mockRejectedValue(
      new DOMException("容量が足りません", "QuotaExceededError"),
    );

    act(() => {
      result.current.update(confirmWithEdit);
    });

    expect(result.current.work?.proposals.mappy?.status).toBe("confirmed");
  });

  it("読み込みに失敗したら notFound になる", async () => {
    vi.spyOn(workStorage, "get").mockRejectedValue(
      new DOMException("使えません", "InvalidStateError"),
    );

    const { result } = renderHook(() => useWork("any"));

    await waitFor(() => {
      expect(result.current.status).toBe("notFound");
    });
  });
});
