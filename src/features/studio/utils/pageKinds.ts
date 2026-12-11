import type { PageItem } from "@/types/work";

export const PAGE_KIND_LABELS: Record<PageItem["kind"], string> = {
  page: "ページ",
  list: "一覧",
  external: "外部リンク",
};
