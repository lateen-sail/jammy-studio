import type { PageItem } from "@/types/work";

type PagesFieldProps = { pages: PageItem[] };

/** 使う画面を選ぶ欄。画面がなければ出さない */
export function PagesField({ pages }: PagesFieldProps) {
  if (pages.length === 0) return null;
  return (
    <fieldset className="flex min-w-0 flex-col gap-2">
      <legend className="mb-2 text-body-sm font-bold">使う画面</legend>
      <div className="flex flex-wrap gap-x-5 gap-y-2">
        {pages.map(({ id, name }) => (
          <label
            key={id}
            className="flex min-w-0 items-center gap-2 text-body-sm wrap-anywhere"
          >
            <input
              type="checkbox"
              name="pageIds"
              value={id}
              className="size-6 shrink-0 accent-block-black"
            />
            {name}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
