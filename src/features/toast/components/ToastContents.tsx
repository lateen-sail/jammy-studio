import { cn } from "cn";
import { useId } from "react";

import { pagePaths } from "@/features/toast/utils/pagePaths";
import type { Work } from "@/types/work";

type ToastContentsProps = { work: Work };

type ContentsProps = {
  title: string;
  className: string;
  rows: { id: string; text: string; note?: string }[];
};

function Contents({ title, className, rows }: ContentsProps) {
  const titleId = useId();

  return (
    <section
      aria-labelledby={titleId}
      className={cn(
        "flex min-w-0 flex-col gap-4 p-6 md:p-8 max-md:[&:not(:last-child)]:border-b-2 md:[&:not(:last-child)]:border-r-2",
        className,
      )}
    >
      <h2 id={titleId} className="font-display text-heading-2">
        {title}
      </h2>
      <ul className="divide-y-2 border-y-2 text-body-sm wrap-anywhere">
        {rows.map(({ id, text, note }) => (
          <li key={id} className="flex flex-wrap items-baseline gap-x-3 py-2">
            <span className="min-w-0">{text}</span>
            {note ? <span className="min-w-0 text-caption">{note}</span> : null}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** 確定した画面、データ、API の一覧 */
export function ToastContents({ work }: ToastContentsProps) {
  const { mappy, jenity, rb } = work.proposals;

  return (
    <div className="grid border-b-2 md:grid-cols-3">
      <Contents
        title="画面"
        className="bg-block-green"
        rows={pagePaths(mappy?.items ?? []).map(({ id, path }) => ({
          id,
          text: path,
        }))}
      />
      <Contents
        title="データ"
        className="bg-block-blue"
        rows={(jenity?.items ?? []).map(({ id, name, label }) => ({
          id,
          text: name,
          note: label,
        }))}
      />
      <Contents
        title="API"
        className="bg-block-pink"
        rows={(rb?.items ?? []).map(({ id, method, path, purpose }) => ({
          id,
          text: `${method} ${path}`,
          note: purpose,
        }))}
      />
    </div>
  );
}
