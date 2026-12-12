import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  createSampleClient,
  requestProposal,
  requestQuestions,
  requestTakeaways,
  SampleError,
  type SampleLoaders,
} from "@/lib/jammySamples";
import { pickSample, SAMPLE_IDEAS } from "@/lib/sampleIdeas";
import { type Sample, SAMPLE_IDS, sampleSchema } from "@/types/sample";
import type { EntityItem, PageItem } from "@/types/work";

const files = import.meta.glob<unknown>("/fixtures/samples/*.json", {
  eager: true,
  import: "default",
});

function fixture(id: string): Sample {
  return sampleSchema.parse(files[`/fixtures/samples/${id}.json`]);
}

function stubReducedMotion(reduce: boolean) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({
      matches: reduce && query === "(prefers-reduced-motion: reduce)",
    })),
  );
}

/** 待ちを進めて、提案が返るまで流す */
async function settle<T>(promise: Promise<T>) {
  await vi.advanceTimersByTimeAsync(1000);
  return promise;
}

beforeEach(() => {
  vi.useFakeTimers();
  stubReducedMotion(false);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("pickSample", () => {
  it.each(Object.entries(SAMPLE_IDEAS))(
    "[1001] 見本の文には見本の ID を返す（%s）",
    (id, idea) => {
      expect(pickSample(idea)).toBe(id);
      expect(pickSample(`  ${idea}\n`)).toBe(id);
    },
  );

  it("[1001] 書き換えた見本やほかの文には common を返す", () => {
    expect(pickSample(`${SAMPLE_IDEAS.reading}。毎日使う`)).toBe("common");
    expect(pickSample("ペットの散歩を記録するアプリ")).toBe("common");
    expect(pickSample("")).toBe("common");
  });

  it("[1007] SAMPLE_IDEAS の文が、各サンプルの Sample.idea と一致する", () => {
    for (const [id, idea] of Object.entries(SAMPLE_IDEAS)) {
      expect(fixture(id).idea).toBe(idea);
    }
    expect(Object.keys(SAMPLE_IDEAS).sort()).toEqual(
      SAMPLE_IDS.filter((id) => id !== "common").sort(),
    );
  });
});

describe("requestProposal", () => {
  it.each(["mappy", "jenity", "rb"] as const)(
    "[1002] %s のサンプルの提案を status: proposed で返す",
    async (jammy) => {
      const sample = fixture("circle");

      const proposal = await settle(
        requestProposal({ sampleId: "circle", jammy }),
      );

      expect(proposal).toEqual({
        jammy,
        message: sample.proposals[jammy].message,
        items: sample.proposals[jammy].items,
        status: "proposed",
      });
    },
  );

  it("[1003] keep を渡すと、直した項目と足した項目を残す", async () => {
    const [first, second] = fixture("reading").proposals.mappy.items;
    if (!first || !second) throw new Error("サンプルの画面が足りない");
    const edited: PageItem = { ...second, name: "本の一覧" };
    const added: PageItem = {
      id: "user-1",
      name: "設定",
      purpose: "通知を切り替える",
      parentId: first.id,
      kind: "page",
    };

    const proposal = await settle(
      requestProposal({
        sampleId: "reading",
        jammy: "mappy",
        keep: [added, edited],
      }),
    );

    const ids = proposal.items.map(({ id }) => id);
    expect(proposal.items[1]).toEqual(edited);
    expect(ids.at(-1)).toBe("user-1");
    expect(ids).toEqual([
      ...fixture("reading").proposals.mappy.items.map(({ id }) => id),
      "user-1",
    ]);
  });

  it("[1003] 直した項目は、型の合うジャミーの提案にだけ残る", async () => {
    const [first] = fixture("recipe").proposals.jenity.items;
    if (!first) throw new Error("サンプルのテーブルが足りない");
    const table: EntityItem = { ...first, label: "料理する人" };

    const proposal = await settle(
      requestProposal({ sampleId: "recipe", jammy: "jenity", keep: [table] }),
    );

    expect(proposal.items[0]).toEqual(table);
    expect(proposal.items).toHaveLength(
      fixture("recipe").proposals.jenity.items.length,
    );
  });

  it("[1004] 返す前に1秒待つ", async () => {
    // 実際の読み込みは時間を進めても終わるとは限らないため、すぐ返す読み込みで待ちの時間だけを測る
    const client = createSampleClient(
      loaders(() => Promise.resolve(fixture("reading"))),
    );
    const onDone = vi.fn();
    void client
      .requestProposal({ sampleId: "reading", jammy: "mappy" })
      .then(onDone);

    await vi.advanceTimersByTimeAsync(999);
    expect(onDone).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(1);
    expect(onDone).toHaveBeenCalledOnce();
  });

  it("[1004] prefers-reduced-motion: reduce では待たない", async () => {
    stubReducedMotion(true);

    // 時間を進めないため、待つと返らずにテストが時間切れになる
    const proposal = await requestProposal({
      sampleId: "reading",
      jammy: "mappy",
    });

    expect(proposal.status).toBe("proposed");
    expect(vi.getTimerCount()).toBe(0);
  });

  it("[1005] 読み込みに失敗すると SampleError の load を投げる", async () => {
    const client = createSampleClient(
      loaders(() => Promise.reject(new TypeError("Failed to fetch"))),
    );

    const error = await settle(
      client
        .requestProposal({ sampleId: "reading", jammy: "mappy" })
        .catch((caught: unknown) => caught),
    );

    expect(error).toBeInstanceOf(SampleError);
    expect(error).toMatchObject({
      kind: "load",
      detail: "サンプルを読み込めませんでした",
    });
  });

  it("[1005] スキーマを通らないサンプルで SampleError の invalid を投げる", async () => {
    const client = createSampleClient(
      loaders(() => Promise.resolve({ id: "reading", proposals: {} })),
    );

    const error = await settle(
      client
        .requestProposal({ sampleId: "reading", jammy: "mappy" })
        .catch((caught: unknown) => caught),
    );

    expect(error).toBeInstanceOf(SampleError);
    expect(error).toMatchObject({
      kind: "invalid",
      detail: "サンプルの中身を読み取れませんでした",
    });
  });

  it("[1006] signal で待ちを取り消せる", async () => {
    const controller = new AbortController();
    const onDone = vi.fn();
    const result = requestProposal(
      { sampleId: "reading", jammy: "mappy" },
      controller.signal,
    ).then(onDone, (error: unknown) => error);

    await vi.advanceTimersByTimeAsync(500);
    controller.abort();
    await vi.advanceTimersByTimeAsync(500);

    expect(onDone).not.toHaveBeenCalled();
    expect(await result).toMatchObject({ name: "AbortError" });
  });

  it("[1006] 取り消し済みの signal では、待たずに取り消しを返す", async () => {
    const controller = new AbortController();
    controller.abort();

    const error = await requestProposal(
      { sampleId: "reading", jammy: "mappy" },
      controller.signal,
    ).catch((caught: unknown) => caught);

    expect(error).toMatchObject({ name: "AbortError" });
  });
});

describe("requestQuestions と requestTakeaways", () => {
  it("[1002] requestQuestions が、そのジャミーの「なぜ？」だけを返す", async () => {
    const questions = await requestQuestions({
      sampleId: "recipe",
      jammy: "rb",
    });

    expect(questions).toEqual(
      fixture("recipe").questions.filter(({ jammy }) => jammy === "rb"),
    );
  });

  it("[1002] requestTakeaways が、学んだポイントを待ってから返す", async () => {
    const takeaways = await settle(requestTakeaways("common"));

    expect(takeaways).toEqual(fixture("common").takeaways);
  });

  it("[1006] requestTakeaways の待ちも signal で取り消せる", async () => {
    const controller = new AbortController();
    const result = requestTakeaways("common", controller.signal).catch(
      (error: unknown) => error,
    );

    controller.abort();
    await vi.advanceTimersByTimeAsync(1000);

    expect(await result).toMatchObject({ name: "AbortError" });
  });
});

function loaders(load: () => Promise<unknown>): SampleLoaders {
  return { reading: load, circle: load, recipe: load, common: load };
}
