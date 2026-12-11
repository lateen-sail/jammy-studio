import { Link } from "@tanstack/react-router";
import { cn } from "cn";
import { Check, Lock } from "lucide-react";
import type { ReactNode } from "react";

import { Jammy } from "@/components/my/art/Jammy";
import { JamTag } from "@/components/my/display/JamTag";
import {
  getStepState,
  isToastReady,
  type StepState,
} from "@/features/studio/utils/stepState";
import { JAMMY_KEYS, type JammyKey, type Work } from "@/types/work";

type StepNavProps = { work: Work; current: JammyKey };

const STEPS = {
  mappy: { label: "画面", block: "bg-block-green" },
  jenity: { label: "データ", block: "bg-block-blue" },
  rb: { label: "API", block: "bg-block-pink" },
} as const;

const ITEM_CLASSES =
  "group flex h-full items-end justify-between gap-2 px-1 pt-3 min-[24rem]:px-3 lg:px-4 xl:px-6";
const LINK_CLASSES = `${ITEM_CLASSES} focus-visible:-outline-offset-3`;
const STATUS_CLASSES =
  "flex items-center gap-1 font-sans text-caption font-bold";

const STATUSES: Record<StepState, ReactNode> = {
  done: (
    <span className={STATUS_CLASSES}>
      <Check className="size-3.5" strokeWidth={2.5} aria-hidden />
      できた
    </span>
  ),
  current: <JamTag className="whitespace-nowrap">いまここ</JamTag>,
  next: <span className={STATUS_CLASSES}>つぎ</span>,
  locked: (
    <span className={STATUS_CLASSES}>
      <Lock className="size-3.5" strokeWidth={2.5} aria-hidden />
      まだ
    </span>
  ),
};

type StepLabelProps = { label: string; status: ReactNode };

function StepLabel({ label, status }: StepLabelProps) {
  return (
    <span className="flex flex-col gap-1 pb-3">
      <span className="font-display leading-normal whitespace-nowrap">
        {label}
      </span>
      {status}
    </span>
  );
}

/** 4つのステップ。開けるステップだけをリンクにする */
export function StepNav({ work, current }: StepNavProps) {
  const canToast = isToastReady(work);

  return (
    <nav aria-label="ステップ">
      <ol className="grid h-full grid-cols-4 lg:grid-cols-[repeat(4,9rem)] xl:grid-cols-[repeat(4,11rem)]">
        {JAMMY_KEYS.map((step) => {
          const { label, block } = STEPS[step];
          const state = getStepState(work, step, current);
          const content = (
            <>
              <StepLabel label={label} status={STATUSES[state]} />
              <Jammy
                jammy={step}
                size={64}
                decorative
                className="transition-[rotate] duration-300 group-hover:group-[a]:-rotate-3 max-md:hidden"
              />
            </>
          );
          return (
            <li key={step} className={cn("overflow-hidden", block)}>
              {state === "locked" ? (
                <div className={ITEM_CLASSES}>{content}</div>
              ) : (
                <Link
                  to="/studio/$workId"
                  params={{ workId: work.id }}
                  search={{ step }}
                  aria-current={state === "current" ? "step" : undefined}
                  className={LINK_CLASSES}
                >
                  {content}
                </Link>
              )}
            </li>
          );
        })}
        <li className="overflow-hidden bg-block-orange">
          {canToast ? (
            <Link
              to="/toast/$workId"
              params={{ workId: work.id }}
              className={LINK_CLASSES}
            >
              <StepLabel
                label="設計書"
                status={<span className={STATUS_CLASSES}>さいご</span>}
              />
            </Link>
          ) : (
            <div className={ITEM_CLASSES}>
              <StepLabel
                label="設計書"
                status={
                  <span className={STATUS_CLASSES}>
                    <Lock className="size-3.5" strokeWidth={2.5} aria-hidden />
                    さいご
                  </span>
                }
              />
            </div>
          )}
        </li>
      </ol>
    </nav>
  );
}
