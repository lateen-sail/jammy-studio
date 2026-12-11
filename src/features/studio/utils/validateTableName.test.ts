import { describe, expect, it } from "vitest";

import { validateTableName } from "@/features/studio/utils/validateTableName";

describe("validateTableName", () => {
  it("[2404] 使える名前なら、undefined を返す", () => {
    expect(validateTableName("book_tags2", ["users"])).toBeUndefined();
  });

  it.each([
    ["", "テーブル名を入力してください"],
    [
      "Books",
      "テーブル名は小文字で始め、半角の小文字、数字、_で入力してください",
    ],
    ["本", "テーブル名は小文字で始め、半角の小文字、数字、_で入力してください"],
    ["a".repeat(31), "テーブル名は30文字以内で入力してください"],
    ["users", "同じテーブル名があります。別の名前を入力してください"],
  ])("[2404] 「%s」は使えない", (name, reason) => {
    expect(validateTableName(name, ["users"])).toBe(reason);
  });
});
