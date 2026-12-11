import type { ComponentProps, ReactNode } from "react";

import { Jammy } from "@/components/my/art/Jammy";
import { Bubble } from "@/components/my/display/Bubble";
import { ItemTitle } from "@/features/studio/components/ItemTitle";
import { WhyButton } from "@/features/studio/components/WhyButton";
import type { JammyKey } from "@/types/work";

type ItemRowProps = Omit<ComponentProps<typeof ItemTitle>, "actions"> & {
  /** 「なぜ？」を聞く項目の ID */
  itemId?: string;
  jammy: JammyKey;
  facts: { label: string; value: string }[];
  reason?: string;
  /** 項目と理由の間に出すもの */
  children?: ReactNode;
};

/** 提案の一覧の1行。理由をジャミーの吹き出しで添える */
export function ItemRow({
  itemId,
  jammy,
  facts,
  reason,
  children,
  ...titleProps
}: ItemRowProps) {
  return (
    <li className="flex flex-col gap-4 border-b-2 py-6">
      <ItemTitle
        {...titleProps}
        actions={
          itemId ? <WhyButton itemId={itemId} title={titleProps.title} /> : null
        }
      />
      <dl className="grid grid-cols-[5.5rem_1fr] gap-x-4 gap-y-1 text-body-sm">
        {facts.map(({ label, value }) => (
          <div key={label} className="contents">
            <dt className="font-bold">{label}</dt>
            <dd className="min-w-0 wrap-anywhere">{value}</dd>
          </div>
        ))}
      </dl>
      {children}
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
