import { describe, expect, it } from "vitest";

import { type Sample, sampleSchema } from "@/types/sample";
import { JAMMY_KEYS } from "@/types/work";

const files = import.meta.glob<unknown>("/fixtures/samples/*.json", {
  eager: true,
  import: "default",
});

function load(id: string): unknown {
  return files[`/fixtures/samples/${id}.json`];
}

function parseSample(id: string): Sample {
  return sampleSchema.parse(load(id));
}

const SAMPLE_IDS = ["reading", "circle", "recipe", "common"] as const;

/** 通るサンプルを複製して、1か所だけ壊す */
function broken(mutate: (sample: Sample) => void) {
  const sample = structuredClone(parseSample("reading"));
  mutate(sample);
  return sampleSchema.safeParse(sample);
}

describe("サンプル", () => {
  it.each(SAMPLE_IDS)("[901] %s のサンプルが sampleSchema を通る", (id) => {
    const result = sampleSchema.safeParse(load(id));

    expect(result.error?.issues).toBeUndefined();
    expect(result.data?.id).toBe(id);
  });

  it("[901] fixtures/samples/ には4つのサンプルだけがある", () => {
    expect(Object.keys(files).sort()).toEqual(
      SAMPLE_IDS.map((id) => `/fixtures/samples/${id}.json`).sort(),
    );
  });

  it.each(SAMPLE_IDS)(
    "[902] %s に、理由つきの3人の提案、ステップごとに3つ以上の「なぜ？」、学んだポイント3つがある",
    (id) => {
      const sample = parseSample(id);

      for (const jammy of JAMMY_KEYS) {
        const { message, items } = sample.proposals[jammy];
        expect(message.length).toBeGreaterThan(0);
        expect(items.length).toBeGreaterThan(0);
        expect(items.every(({ reason }) => reason.length > 0)).toBe(true);
        expect(
          sample.questions.filter((question) => question.jammy === jammy)
            .length,
        ).toBeGreaterThanOrEqual(3);
      }
      expect(sample.takeaways).toHaveLength(3);
    },
  );

  it("[903] pageIds が指す先のない画面を持つと通らない", () => {
    const result = broken((sample) => {
      sample.proposals.jenity.items[0]?.pageIds.push("missing-page");
    });

    expect(result.success).toBe(false);
    expect(result.error?.issues.map(({ path }) => path.join("."))).toEqual([
      "proposals.jenity.items.0.pageIds",
    ]);
  });

  it("[903] foreignKey が指す先のないテーブルを持つと通らない", () => {
    const result = broken((sample) => {
      const field = sample.proposals.jenity.items
        .flatMap(({ fields }) => fields)
        .find(({ foreignKey }) => foreignKey !== undefined);
      if (field) field.foreignKey = "missing-table";
    });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toContain("missing-table");
  });

  it("[903] WhyQuestion.itemId が指す先のない項目を持つと通らない", () => {
    const result = broken((sample) => {
      const question = sample.questions.find(({ itemId }) => itemId);
      if (question) question.itemId = "missing-item";
    });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toContain("missing-item");
  });

  it("[903] EndpointItem の pageIds も、指す先のない画面を持つと通らない", () => {
    const result = broken((sample) => {
      sample.proposals.rb.items[0]?.pageIds.push("missing-page");
    });

    expect(result.success).toBe(false);
    expect(result.error?.issues.map(({ path }) => path.join("."))).toEqual([
      "proposals.rb.items.0.pageIds",
    ]);
  });
});
