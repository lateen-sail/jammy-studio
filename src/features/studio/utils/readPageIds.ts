import type { PageItem } from "@/types/work";

/** PagesField で選んだ画面の ID を返す */
export function readPageIds(data: FormData, pages: PageItem[]) {
  const selected = data.getAll("pageIds");
  return pages.map(({ id }) => id).filter((id) => selected.includes(id));
}
