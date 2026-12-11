import type { ReactNode } from "react";

import { Jammy } from "@/components/my/art/Jammy";
import { Bubble } from "@/components/my/display/Bubble";
import type { JammyKey } from "@/types/work";

type ItemRowProps = {
  jammy: JammyKey;
  title: string;
  subtitle?: string;
  facts: { label: string; value: string }[];
  reason?: string;
  actions?: ReactNode;
};

/** 提案の一覧の1行。理由をジャミーの吹き出しで添える */
export function ItemRow({
  jammy,
  title,
  subtitle,
  facts,
  reason,
  actions,
}: ItemRowProps) {
  return (
    <li className="flex flex-col gap-4 border-b-2 py-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 flex-wrap items-baseline gap-x-3">
          <h3 className="font-display text-heading-3 wrap-anywhere">{title}</h3>
          {subtitle ? <p className="text-body-sm">{subtitle}</p> : null}
        </div>
        {actions}
      </div>
      <dl className="grid grid-cols-[5.5rem_1fr] gap-x-4 gap-y-1 text-body-sm">
        {facts.map(({ label, value }) => (
          <div key={label} className="contents">
            <dt className="font-bold">{label}</dt>
            <dd className="min-w-0 wrap-anywhere">{value}</dd>
          </div>
        ))}
      </dl>
      {reason ? (
        <div className="flex items-start gap-3">
          <Jammy jammy={jammy} size={48} decorative className="shrink-0" />
          <Bubble tail="left" className="min-w-0 flex-1 wrap-anywhere">
            {`なぜ？\u3000${reason}`}
          </Bubble>
        </div>
      ) : null}
    </li>
  );
}
