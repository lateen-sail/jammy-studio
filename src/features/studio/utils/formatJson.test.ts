import { describe, expect, it } from "vitest";

import { formatJson } from "@/features/studio/utils/formatJson";

describe("formatJson", () => {
  it("[2502] JSON を整形する", () => {
    expect(formatJson('{"id":"b1","tags":["本"]}')).toBe(
      '{\n  "id": "b1",\n  "tags": [\n    "本"\n  ]\n}',
    );
  });

  it("[2502] JSON として読めないときは、そのまま返す", () => {
    expect(formatJson("{id: b1}")).toBe("{id: b1}");
  });
});
