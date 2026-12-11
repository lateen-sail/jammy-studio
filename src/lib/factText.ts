import type { PageItem } from "@/types/work";

/** 重なりを除いてつなぐ。1つもなければ「なし」 */
export function joinOrNone(texts: string[], separator: string) {
  return [...new Set(texts)].join(separator) || "なし";
}

/** 使う画面の名前。サイトマップで消した画面は除く */
export function pageNames(pages: PageItem[], pageIds: string[]) {
  return joinOrNone(
    pages.filter(({ id }) => pageIds.includes(id)).map(({ name }) => name),
    "、",
  );
}
