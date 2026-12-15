import { Link } from "@tanstack/react-router";
import { cn } from "cn";
import { Check, Circle, CircleDot, type LucideIcon } from "lucide-react";

import { Jammy } from "@/components/my/art/Jammy";
import { getStepState, isToastReady, type StepState } from "@/lib/stepState";
import { JAMMY_KEYS, type JammyKey, type Work } from "@/types/work";

type StepNavProps = { work: Work; current: JammyKey };

const STEPS = {
  mappy: { label: "画面", block: "bg-block-green" },
  jenity: { label: "データ", block: "bg-block-blue" },
  rb: { label: "API", block: "bg-block-pink" },
} as const;

const ITEM_CLASSES =
  "group flex h-full flex-col items-center justify-center gap-2 py-3 md:justify-between md:pb-0";
const LINK_CLASSES = `${ITEM_CLASSES} focus-visible:-outline-offset-3`;

/** 見えるのはアイコンだけにし、状態は読み上げで伝える */
const STATES: Record<StepState, { icon: LucideIcon; text: string }> = {
  done: { icon: Check, text: "できた" },
  current: { icon: CircleDot, text: "いまここ" },
  next: { icon: Circle, text: "つぎ" },
  locked: { icon: Circle, text: "まだ" },
};

type StepLabelProps = { label: string; state: StepState };

function StepLabel({ label, state }: StepLabelProps) {
  const { icon: Icon, text } = STATES[state];

  return (
    <span className="relative flex items-center gap-1 font-display leading-normal whitespace-nowrap">
      {/* 開いているステップの点を、小さくても見える大きさにする */}
      <Icon
        className="size-4 shrink-0 [&>circle+circle]:[r:3px]"
        strokeWidth={3}
        aria-hidden
      />
      {label}
      <span className="sr-only">{text}</span>
    </span>
  );
}

/** 4つのステップ。開けるステップだけをリンクにする */
export function StepNav({ work, current }: StepNavProps) {
  const canToast = isToastReady(work);

  return (
    <nav aria-label="ステップ">
      <ol className="grid h-full grid-cols-4 lg:grid-cols-[repeat(4,7rem)]">
        {JAMMY_KEYS.map((step) => {
          const { label, block } = STEPS[step];
          const state = getStepState(work, step, current);
          const content = (
            <>
              <StepLabel label={label} state={state} />
              <Jammy
                jammy={step}
                size={64}
                decorative
                className="transition-[rotate] duration-300 group-hover:group-[a]:-rotate-3 max-md:hidden"
              />
            </>
          );
          return (
            <li
              key={step}
              className={cn("overflow-hidden not-first:border-l-2", block)}
            >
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
        <li className="overflow-hidden border-l-2 bg-block-orange">
          {canToast ? (
            <Link
              to="/toast/$workId"
              params={{ workId: work.id }}
              className={LINK_CLASSES}
            >
              <StepLabel label="設計書" state="next" />
            </Link>
          ) : (
            <div className={ITEM_CLASSES}>
              <StepLabel label="設計書" state="locked" />
            </div>
          )}
        </li>
      </ol>
    </nav>
  );
}
