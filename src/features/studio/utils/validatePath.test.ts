import { describe, expect, it } from "vitest";

import { validatePath } from "@/features/studio/utils/validatePath";

const USED = [{ method: "GET", path: "/books" }] as const;

describe("validatePath", () => {
  it.each(["/", "/books/{id}/reviews", "/me"])("「%s」は使える", (path) => {
    expect(validatePath({ method: "GET", path }, USED)).toBeUndefined();
  });

  it("同じパスでも、メソッドが違えば使える", () => {
    expect(
      validatePath({ method: "POST", path: "/books" }, USED),
    ).toBeUndefined();
  });

  it.each([
    ["", "パスを入力してください"],
    ["books", "パスは / で始め、半角の英数字と記号で入力してください"],
    ["/本", "パスは / で始め、半角の英数字と記号で入力してください"],
    ["/books", "同じメソッドとパスのAPIがあります。別のパスを入力してください"],
  ])("「%s」は使えない", (path, reason) => {
    expect(validatePath({ method: "GET", path }, USED)).toBe(reason);
  });
});
