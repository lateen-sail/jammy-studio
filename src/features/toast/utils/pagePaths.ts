import type { PageItem } from "@/types/work";

type PagePath = { id: string; path: string };

/** 画面ごとの、親からの道順。トップが1つなら、どの画面にも付くため省く */
export function pagePaths(pages: PageItem[]): PagePath[] {
  const ids = new Set(pages.map(({ id }) => id));
  const roots = pages.filter(
    ({ parentId }) => parentId === undefined || !ids.has(parentId),
  );

  function walk({ id, name }: PageItem, ancestors: string[]): PagePath[] {
    const names = [...ancestors, name];
    const isOnlyRoot = roots.length === 1 && roots[0]?.id === id;
    return [
      { id, path: names.join(" ＞ ") },
      ...pages
        .filter(({ parentId }) => parentId === id)
        .flatMap((child) => walk(child, isOnlyRoot ? [] : names)),
    ];
  }

  return roots.flatMap((root) => walk(root, []));
}
