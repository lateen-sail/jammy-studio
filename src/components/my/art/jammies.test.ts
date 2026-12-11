import { describe, expect, it } from "vitest";

import { JAMMIES } from "@/components/my/art/jammies";
import { JAMMY_KEYS } from "@/types/work";

describe("JAMMIES", () => {
  it("[1703] 3人の名前、ジャム、担当、色がある", () => {
    expect(
      JAMMY_KEYS.map((key) => {
        const { name, jam, role, color } = JAMMIES[key];
        return [JAMMIES[key].key, name, jam, role, color];
      }),
    ).toEqual([
      ["mappy", "マッピー", "マーマレード", "画面構成", "green"],
      ["jenity", "ジェニティ", "いちご", "データ構造", "blue"],
      ["rb", "アールビー", "ブルーベリー", "API", "pink"],
    ]);
  });

  it.each(JAMMY_KEYS)(
    "[1703] %s の性格と、大事にしている考え方がある",
    (key) => {
      const { traits, motto } = JAMMIES[key];

      expect(traits).toHaveLength(3);
      for (const text of [...traits, motto]) expect(text).not.toBe("");
    },
  );
});
