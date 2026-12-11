import { Link } from "@tanstack/react-router";
import { cn } from "cn";
import { ArrowRight } from "lucide-react";

import { JAMMIES } from "@/components/my/art/jammies";
import { Jammy } from "@/components/my/art/Jammy";
import { DeleteWork } from "@/features/works/components/DeleteWork";
import { formatDate } from "@/lib/formatDate";
import { isToastReady, resolveStep } from "@/lib/stepState";
import { JAMMY_KEYS, type Work } from "@/types/work";

type WorkRowProps = { work: Work; onDelete: (id: string) => void };

// 行のどこを押しても開くよう、リンクを行いっぱいに広げる
const LINK_CLASSES =
  "decoration-2 group-hover:underline group-hover:decoration-wavy after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:-outline-offset-6 focus-visible:after:outline-ring";

/** 作品の1行。進んだステップまでの瓶を濃く出す */
export function WorkRow({ work, onDelete }: WorkRowProps) {
  const { id, title, idea, updatedAt, proposals } = work;
  const isReady = isToastReady(work);
  const step = resolveStep(work, work.current);

  return (
    <li className="group relative grid grid-cols-[1fr_auto] items-center gap-4 px-6 py-6 md:px-10 lg:grid-cols-[1fr_17rem_8rem_auto] lg:gap-8">
      <div className="col-span-full flex min-w-0 flex-col gap-1 lg:col-span-1">
        <h2 className="font-display text-heading-3 wrap-anywhere">
          {isReady ? (
            <Link
              to="/toast/$workId"
              params={{ workId: id }}
              className={LINK_CLASSES}
            >
              {title}
            </Link>
          ) : (
            <Link
              to="/studio/$workId"
              params={{ workId: id }}
              search={{ step }}
              className={LINK_CLASSES}
            >
              {title}
            </Link>
          )}
        </h2>
        {idea === title ? null : (
          <p className="line-clamp-2 text-body-sm wrap-anywhere lg:line-clamp-1">
            {idea}
          </p>
        )}
      </div>
      <div className="col-span-full flex items-center gap-3 lg:col-span-1">
        <span className="flex shrink-0 items-end">
          {JAMMY_KEYS.map((jammy) => (
            <Jammy
              key={jammy}
              jammy={jammy}
              size={48}
              decorative
              className={cn(
                "transition-[rotate] duration-300 group-hover:-rotate-3",
                jammy !== step &&
                  proposals[jammy]?.status !== "confirmed" &&
                  "opacity-35",
              )}
            />
          ))}
        </span>
        <span className="text-body-sm font-bold">
          {isReady ? "設計書ができました" : `${JAMMIES[step].name}のステップ`}
        </span>
      </div>
      <p className="flex items-center gap-3 font-en text-lg tracking-wide">
        <span className="sr-only">更新日</span>
        <time dateTime={updatedAt}>{formatDate(new Date(updatedAt))}</time>
        <ArrowRight
          className="size-5 transition-transform group-hover:translate-x-1"
          strokeWidth={2.5}
          aria-hidden
        />
      </p>
      <div className="relative">
        <DeleteWork
          title={title}
          onDelete={() => {
            onDelete(id);
          }}
        />
      </div>
    </li>
  );
}
