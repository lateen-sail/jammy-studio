import "fake-indexeddb/auto";

import { clear, get as getRaw, set as setRaw } from "idb-keyval";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { workStorage } from "@/lib/workStorage";

beforeEach(async () => {
  await clear();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("workStorage", () => {
  it("[1201] create で作った作品を get と list で読み戻せ、sampleId が残る", async () => {
    const created = await workStorage.create(
      "読んだ本の感想を記録して、友だちにすすめたい",
      "reading",
    );

    expect(created).toMatchObject({
      idea: "読んだ本の感想を記録して、友だちにすすめたい",
      title: "読んだ本の感想を記録して、友だちにすすめ",
      sampleId: "reading",
      current: "mappy",
      proposals: {},
    });
    expect(created.createdAt).toBe(created.updatedAt);

    await expect(workStorage.get(created.id)).resolves.toEqual(created);
    await expect(workStorage.list()).resolves.toEqual([created]);
  });

  it("[1201] list は updatedAt の新しい順に並ぶ", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-01T00:00:00Z"));
    const older = await workStorage.create("古いアイデア", "common");
    vi.setSystemTime(new Date("2026-12-02T00:00:00Z"));
    const newer = await workStorage.create("新しいアイデア", "common");
    vi.setSystemTime(new Date("2026-12-03T00:00:00Z"));
    const touched = { ...older, updatedAt: new Date().toISOString() };
    await workStorage.save(touched);

    const ids = (await workStorage.list()).map((work) => work.id);
    expect(ids).toEqual([older.id, newer.id]);
  });

  it("[1201] remove で消した作品は読めない", async () => {
    const created = await workStorage.create("消すアイデア", "common");

    await workStorage.remove(created.id);

    await expect(workStorage.get(created.id)).resolves.toBeUndefined();
    await expect(workStorage.list()).resolves.toEqual([]);
  });

  it("[1204] 読めない版の作品は一覧から外し、消さずに残し、ほかの作品は読める", async () => {
    const readable = await workStorage.create("読めるアイデア", "circle");
    const future = { version: 2, work: { id: "future" } };
    await setRaw("work:future", future);
    await setRaw("work:broken", "壊れた値");
    await setRaw("other", { version: 1, work: readable });

    await expect(workStorage.list()).resolves.toEqual([readable]);
    await expect(workStorage.get("future")).resolves.toBeUndefined();
    await expect(getRaw("work:future")).resolves.toEqual(future);
  });
});
